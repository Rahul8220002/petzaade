import mongoose from "mongoose";
import { Booking } from "../models/booking.model.js";
import { client } from "../config/db.js";
import Auth from "../models/auth.model.js";
import { scheduleOtp } from "../job/scheduleOtp.js";
import { getOtpSendTime } from "../util/globalfunction.js";
import admin, { sendMulticastNotification } from "./firebase.service.js"
import PetUser from "../models/petuser.model.js";

const RADII = [5, 10, 20]; // km
const WAIT_TIME = 30000; // 30 seconds


function checkBookingAvailability(timeSlot) {
    if (!timeSlot?.startTime) {
        throw new Error("Start time is required");
    }

    const [hours, minutes] = timeSlot.startTime.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes;

    const closeStart = 0 * 60 + 30;
    const closeEnd = 4 * 60;

    if (totalMinutes >= closeStart && totalMinutes < closeEnd) {
        throw new Error("Booking closed (00:30 - 04:00)");
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


export const createOrderService = async (userId, payload) => {
    checkBookingAvailability(payload?.timeSlot);
    const { cartId, addressId, petId, timeSlot, totalAmount, location } = payload;

    if (!timeSlot?.date || !timeSlot?.startTime || !timeSlot?.endTime) {
        throw new Error("Time slot is required");
    }
    const otpSendTime = getOtpSendTime(
        timeSlot.date,
        timeSlot.startTime
    );
    const order = new Booking({
        userId,
        cartId,
        addressId,
        petId,
        timeSlot,
        totalAmount,
        status: "Pending",
    });


    await order.save();
    const user = await Auth.findById(userId).select("addresses name");



    const address = user.addresses.find(
        a => a._id.toString() === addressId.toString()
    );
    const userpet = await PetUser.findById(petId).select("name");
    if (!userpet) {
        throw new Error("pet details not found");
    }

    scheduleOtp(order?._id, userId, otpSendTime, user?.mobile, user?.name, userpet?.name);

    //const [lng, lat] = address.location.coordinates;
    await client.setEx(
        `booking:${order._id}`,
        600,
        JSON.stringify({
            bookingId: order._id,
            userId,
            location: address.location.coordinates,
            status: "Pending",
            createdAt: new Date()
        })
    );

    findAndNotifyGroomers({
        bookingId: order?._id.toString(),
        location: address.location.coordinates
    });
    return order;
};

export const updateOrderService = async ({ orderId, userId, updateData }) => {
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw new Error("Invalid orderId");
    }

    const order = await Booking.findOne({ _id: orderId, userId });

    if (!order) {
        throw new Error("Order not found");
    }

    if (order.status === "Pending") {
        Object.assign(order, updateData);
        await order.save();
        return order;
    }

    if (order.status === "Confirmed") {
        if (!order.confirmedAt) {
            throw new Error("Confirmation time missing");
        }

        const TEN_MINUTES = 10 * 60 * 1000;
        const now = Date.now();
        const confirmedTime = new Date(order.confirmedAt).getTime();

        if (now - confirmedTime > TEN_MINUTES) {
            throw new Error(
                "Order can only be updated within 10 minutes after confirmation"
            );
        }

        const allowedFields = ["addressId", "timeSlot", "petId"];
        allowedFields.forEach((field) => {
            if (updateData[field] !== undefined) {
                order[field] = updateData[field];
            }
        });

        Object.assign(order, updateData);
        await order.save();
        return order;
    }

    throw new Error("Order cannot be updated");
};

export const findAndNotifyGroomers = async ({ bookingId, location }) => {
    try {
        if (!location || location.length !== 2) {
            return;
        }

        const [lng, lat] = location.map(Number);

        for (const radius of RADII) {

            // Get cached booking from Redis
            const cachedBooking = await client.get(`booking:${bookingId}`);
            if (!cachedBooking) {
                return;
            }

            const groomers = await Auth.aggregate([
                {
                    $geoNear: {
                        near: {
                            type: "Point",
                            coordinates: [lng, lat]
                        },
                        distanceField: "distance",
                        key: "currentLocation",
                        maxDistance: radius * 1000,
                        spherical: true,
                        query: {
                            role: "goomer",
                            status: "1",
                            isOnline: true,
                            isBusy: false,
                            // roletype: "goomer" 
                        },
                    },
                },
                {
                    $addFields: {
                        distanceKm: { $divide: ["$distance", 1000] }
                    }
                },
                {
                    $project: {
                        name: 1,
                        mobile: 1,
                        distance: 1,
                        distanceKm: 1,
                        rating: 1,
                        _id: 1,
                        isOnline: 1,
                        isBusy: 1
                    }
                },
                { $sort: { distance: 1 } },
                { $limit: 5 },
            ]);

            groomers.forEach(g => {
                console.log(`  - ${g.mobile}: ${(g.distanceKm || g.distance / 1000).toFixed(2)} km away`);
            });

            if (!groomers.length) {
                continue;
            }
            for (const groomer of groomers) {
                await sendGroomerNotification({
                    groomerId: groomer._id,
                    bookingId: bookingId,
                });
            }


            await sleep(WAIT_TIME);

            const booking = await Booking.findById(bookingId);
            console.log(booking, "booking")

            if (booking?.status === "Confirmed") {
                await client.del(`booking:${bookingId}`);
                return;
            }
        }

        await Booking.findByIdAndUpdate(bookingId, {
            status: "failed",
            failedReason: "No groomer available or accepted the booking"
        });
        await client.del(`booking:${bookingId}`);

    } catch (err) {
        try {
            await Booking.findByIdAndUpdate(bookingId, {
                status: "failed",
                failedReason: `System error: ${err.message}`
            });
            await client.del(`booking:${bookingId}`);
        } catch (updateErr) {
            throw new Error("Failed to update booking status")
        }
    }
};

export const verifyBookingOtp = async (bookingId, enteredOtp) => {

    const data = await client.get(`booking:otp:${bookingId}`);

    if (!data) {
        throw new Error("OTP expired or not found");
    }

    const parsed = JSON.parse(data);

    if (parsed.otp !== enteredOtp.toString()) {
        throw new Error("Invalid OTP");
    }

    await client.del(`booking:otp:${bookingId}`);

    const updatedBooking = await Booking.findByIdAndUpdate(
        bookingId,
        { status: "Confirmed" },
        { new: true }
    );

    if (!updatedBooking) {
        throw new Error("Booking not found");
    }

    return {
        message: "OTP verified and booking confirmed",
        booking: updatedBooking
    };
};

const isGroomerAvailable = async (groomerId, timeSlot) => {
    const { date, startTime, endTime } = timeSlot;

    const conflict = await Booking.findOne({
        groomerId,
        "timeSlot.date": date,
        status: { $in: ["Confirmed"] },
        $expr: {
            $and: [
                { $lt: ["$timeSlot.startTime", endTime] },
                { $gt: ["$timeSlot.endTime", startTime] }
            ]
        }
    }).select("_id");
    return !conflict;
};

const sendGroomerNotification = async ({ groomerId, bookingId }) => {

    try {
        const groomer = await Auth.findById(groomerId).select("fcmTokens name isBusy isOnline");
        if (
            !groomer ||
            !groomer.fcmTokens?.length ||
            !groomer.isOnline ||
            groomer.isBusy
        ) {
            return;
        }
        // await sleep(WAIT_TIME);
        // get booking + user + pet
        const booking = await Booking.findById(bookingId).populate({
            path: "userId",
            select: "name mobile addresses"
        })
            .populate({
                path: "petId",
                select: "name Breed weight"
            })

        if (!booking) {
            return;
        }
        const available = await isGroomerAvailable(groomerId, booking.timeSlot);

        if (!available) {
            return;
        }

        // extract service address
        const serviceAddress = booking.userId?.addresses?.find(
            addr => addr._id.toString() === booking.addressId.toString()
        );
        const tokens = groomer.fcmTokens.map(t => t.token);

        const message = {
            tokens,
            notification: {
                title: "New Booking Request! 🐾",
                body: `${booking.userId?.name || "Customer"} needs pet grooming`,
            },
            data: {
                type: "NEW_BOOKING",
                bookingId: bookingId.toString(),
                customerName: booking.userId?.name || "Customer",
                customerMobile: booking.userId?.mobile || "",
                petName: booking.petId?.name || "Pet",
                petBreed: booking.petId?.Breed || "",
                petWeight: booking.petId?.weight?.toString() || "",
                serviceAddress: serviceAddress
                    ? `${serviceAddress.addressLine1}, ${serviceAddress.city}`
                    : "Address not specified",
                appointmentDate: booking.timeSlot?.date
                    ? new Date(booking.timeSlot.date).toLocaleDateString()
                    : "",
                appointmentTime: `${booking.timeSlot?.startTime || ""} - ${booking.timeSlot?.endTime || ""}`,
                totalAmount: booking.totalAmount?.toString() || "0",
                timestamp: new Date().toISOString(),

                action: "BOOKING_REQUEST",
                acceptAction: `booking://accept/${bookingId}`,
                rejectAction: `booking://reject/${bookingId}`,
                screen: "BookingAccept",
                id: bookingId.toString(),
            },
            android: {
                notification: {
                    channelId: "booking_requests",
                    priority: "high",
                    sound: "default",
                },
            },
        };

        // send to multiple tokens
        const response = await sendMulticastNotification(message);

        // remove invalid tokens
        const invalidTokens = [];

        response.responses.forEach((res, index) => {
            if (!res.success) {
                const errorCode = res.error.code;

                if (errorCode === "messaging/registration-token-not-registered") {
                    invalidTokens.push(message.tokens[index]);
                }

            }
        });

        if (invalidTokens.length) {
            await Auth.updateOne(
                { _id: groomerId },
                { $pull: { fcmTokens: { token: { $in: invalidTokens } } } }
            );
        }

        return response;

    } catch (error) {
        throw new Error("Error sending notification")
    }
};

export const acceptBookingService = async ({ bookingId, groomerId }) => {
    const booking = await Booking.findById(bookingId);
    if (!booking) throw new Error("Booking not found");

    if (booking.status !== "Pending") {
        throw new Error("Booking already taken or closed");
    }

    const conflict = await Booking.findOne({
        groomerId,
        "timeSlot.date": booking.timeSlot.date,
        status: { $in: ["Confirmed"] },
        $expr: {
            $and: [
                { $lt: ["$timeSlot.startTime", booking.timeSlot.endTime] },
                { $gt: ["$timeSlot.endTime", booking.timeSlot.startTime] }
            ]
        }
    }).select("_id");

    if (conflict) {
        throw new Error("You already have a booking in this time slot");
    }

    booking.groomerId = groomerId;
    booking.status = "Confirmed";

    await booking.save();

    return booking;
};

export const getbookingHistoryService = async ({ userId, orderId }) => {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid userId");
    }

    const filter = { userId };
    if (orderId) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            throw new Error("Invalid orderId");
        }
        filter._id = orderId;
    }

    const orders = await Booking.find(filter)
        .populate("addressId")
        .populate("petId")
        .sort({ createdAt: -1 });

    const TEN_MINUTES = 10 * 60 * 1000;

    const formattedOrders = orders.map((order) => {
        let canUpdate = false;
        let remainingTime = 0;

        if (order.status === "Pending") {
            canUpdate = true;
        }

        if (order.status === "Confirmed" && order.confirmedAt) {
            const diff = Date.now() - new Date(order.confirmedAt).getTime();
            if (diff <= TEN_MINUTES) {
                canUpdate = true;
                remainingTime = Math.ceil(
                    (TEN_MINUTES - diff) / 1000
                );
            }
        }

        return {
            ...order.toObject(),
            canUpdate,
            remainingUpdateSeconds: remainingTime,
        };
    });

    return formattedOrders;
};