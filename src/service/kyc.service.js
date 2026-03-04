import { callNifiApi, NIFI_API } from "../config/apiConfig.js";
import KYC from "../models/kyc.model.js";
import { isValidAadhaar } from "../util/aadharValidator.js";
import { shouldSendPendingReminder } from "../util/globalfunction.js";
import { sendKycRejectedEmail, sendKycVerifiedEmail } from "../util/mailer.js";
import { sendUserOTP } from "../util/otpHandler.util.js";
import { smsTemplates } from "../util/smsTemplates.util.js";

const createOrUpdateKycService = async (payload) => {
    const {
        goomerId,
        personalDetails,
        idProof,
        bankDetails,
        addresses,
        liveimageProof,
        //  livevideoProof,
        equipments
    } = payload;

    if (idProof?.aadhar && !idProof.pan) {
        throw new Error("PAN details are required when Aadhar is provided");
    }

    // if (idProof.aadhar && idProof.aadharStatus !== "verified") {
    //     const payload = {
    //         p3: idProof.aadhar
    //     }
    //     const response = await callNifiApi({
    //         url: NIFI_API.AADHAR_VERIFY,
    //         method: "POST",
    //         payload
    //     });
    //     if (response?.status !== "success") {
    //         throw new Error("Aadhar verification failed");
    //     }
    // }

    let updatedPersonalDetails = personalDetails;

    if (personalDetails) {
        const isComplete = ["fullName", "mobile", "email", "dateOfBirth", "gender"]
            .every(key => !!personalDetails[key]);

        updatedPersonalDetails = {
            ...personalDetails,
            complete: isComplete
        };

        if (!isComplete) {
            throw new Error("All personal details are required");
        }
    }

    let updatedBankDetails = bankDetails;

    if (bankDetails) {
        const isComplete = ["accountHolderName", "accountNumber", "ifscCode", "bankName"]
            .every(key => !!bankDetails[key]);
        updatedBankDetails = {
            ...bankDetails,
            complete: isComplete
        };

        if (!isComplete) {
            throw new Error("All bank details are required");
        }
    }

    let updatedIdProofDetails = idProof;

    if (idProof) {
        const hasAadhar =
            typeof idProof.aadhar === "string" && idProof.aadhar.trim();
        const hasPan =
            typeof idProof.pan === "string" && idProof.pan.trim();

        if (!hasAadhar || !hasPan) {
            throw new Error("All ID proof details are required");
        }

        if (!isValidAadhaar(idProof.aadhar)) {
            throw new Error("Please provide valid Aadhaar details");
        }

        const isPanValid = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(idProof.pan);
        if (!isPanValid) {
            throw new Error("Please provide valid PAN details");
        }

        const existingAadhar = await KYC.findOne({
            "idProof.aadhar": String(idProof.aadhar).trim(),
            goomerId: { $ne: goomerId }
        });
        if (existingAadhar) {
            throw new Error("Aadhar already exists");
        }

        updatedIdProofDetails = {
            aadhar: idProof.aadhar,
            pan: idProof.pan,
            aadharStatus: "pending",
            complete: true
        };
    }

    let updatedImageDetails = liveimageProof;

    if (liveimageProof) {
        const isComplete = ["frontImage"]
            .every(key => !!liveimageProof[key]);
        updatedImageDetails = {
            ...liveimageProof,
            complete: isComplete
        };

        if (!isComplete) {
            throw new Error("All live image proof details are required");
        }
    }

    // let updatedVideoDetails = livevideoProof;

    // if (livevideoProof) {
    //     const isComplete = ["video"]
    //         .every(key => !!livevideoProof[key]);
    //     updatedVideoDetails = {
    //         ...livevideoProof,
    //         complete: isComplete
    //     };

    //     if (!isComplete) {
    //         throw new Error("All live video proof details are required");
    //     }
    // }

    let updateAddressDetails = addresses;

    if (addresses) {
        const isComplete = ["addressLine1", "city", "state", "postalCode"]
            .every(key => !!addresses[key]);
        updateAddressDetails = {
            ...addresses,
            complete: isComplete
        };

        if (!isComplete) {
            throw new Error("All address details are required");
        }
    }
    let updateEquipmentsDetails = equipments;

    if (equipments) {
        const isComplete = ["equipmentsVideo"]
            .every(key => !!equipments[key]);
        updateEquipmentsDetails = {
            ...equipments,
            complete: isComplete
        };

        if (!isComplete) {
            throw new Error("All video details are required");
        }
    }
    const existingKyc = await KYC.findOne({ goomerId }).populate("goomerId", "mobile name");

    const allSections = {
        personalDetails: updatedPersonalDetails || existingKyc?.personalDetails,
        idProof: updatedIdProofDetails || existingKyc?.idProof,
        bankDetails: updatedBankDetails || existingKyc?.bankDetails,
        liveimageProof: updatedImageDetails || existingKyc?.liveimageProof,
        // livevideoProof: updatedVideoDetails || existingKyc?.livevideoProof,
        addresses: updateAddressDetails || existingKyc?.addresses,
        equipments: updateEquipmentsDetails || existingKyc?.equipments
    };

    const updatecomplete = Object.values(allSections)
        .every(section => section && section.complete === true);

    const previousComplete = existingKyc?.complete || false;
    const kyc = await KYC.findOneAndUpdate(
        { goomerId },
        {
            $set: {
                personalDetails: updatedPersonalDetails,
                idProof: updatedIdProofDetails,
                bankDetails: updatedBankDetails,
                addresses: updateAddressDetails,
                liveimageProof: updatedImageDetails,
                // livevideoProof: updatedVideoDetails,
                equipments: updateEquipmentsDetails,
                complete: updatecomplete,
                kycStatus: updatecomplete ? "submitted" : "pending"
            }
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    );

    const currentComplete = kyc?.complete;

    // send SMS only when becomes complete
    if (!previousComplete && currentComplete) {
        const mobile =
            updatedPersonalDetails?.mobile ||
            existingKyc?.goomerId?.mobile;

        const name =
            existingKyc?.goomerId?.name || "User";

        if (mobile) {
            await sendUserOTP({
                templateid: "1007626055539033246",
                mobile,
                template: smsTemplates.groomer_request_submitted,
                data: { name: name }
            });
        }
    }
    return {
        success: true,
        kyc
    };
};

const getAllKycService = async ({
    page = 1,
    limit = 10,
    search,
    status,
    goomerId
}) => {
    const query = {};

    if (status) query.kycStatus = status;
    if (goomerId) query.goomerId = goomerId;

    if (search) {
        query.$or = [
            { kycStatus: { $regex: search, $options: "i" } },
            { "personalDetails.fullName": { $regex: search, $options: "i" } },
            { "personalDetails.mobile": { $regex: search, $options: "i" } },
            { "personalDetails.email": { $regex: search, $options: "i" } },
            { "bankDetails.ifscCode": { $regex: search, $options: "i" } },
            { "bankDetails.accountNumber": { $regex: search, $options: "i" } },
            { "addresses.city": { $regex: search, $options: "i" } },
            { "addresses.state": { $regex: search, $options: "i" } },
            { "addresses.postalCode": { $regex: search, $options: "i" } },
            { "idProof.aadhar": { $regex: search, $options: "i" } },
            { "idProof.pan": { $regex: search, $options: "i" } }
        ];
    }

    const skip = (page - 1) * limit;

    const [kycs, total] = await Promise.all([
        KYC.find(query)
            .populate("goomerId", "name mobile email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),

        KYC.countDocuments(query)
    ]);

    return {
        success: true,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
        kycs
    };
};


const kycChangeStatusService = async ({ kycId, action, remark, status }) => {
    if (!["verified", "rejected"].includes(action)) {
        throw new Error("Invalid KYC action");
    }

    const kyc = await KYC.findById(kycId).populate("goomerId", "name email mobile");
    if (!kyc) {
        throw new Error("KYC not found");
    }

    const details =
        kyc.personalDetails?.complete === true &&
        kyc.idProof?.complete === true &&
        kyc.bankDetails?.complete === true &&
        kyc.liveimageProof?.complete === true &&
        // kyc.livevideoProof?.complete === true &&
        kyc.addresses?.complete === true &&
        kyc.equipments?.complete === true;

    if (action === "verified" && !details) {
        throw new Error(
            "KYC details are incomplete. Please wait until the user submits all required documents."
        );
    }


    kyc.kycStatus = action;
    kyc.remark = remark || "your Kyc has been rejected please submit valid documents";

    const statusToSectionMap = {
        "p.status": "personalDetails",
        "id.status": "idProof",
        "ba.status": "bankDetails",
        "li.status": "liveimageProof",
        // "lv.status": "livevideoProof",
        "ad.status": "addresses",
        "eq.status": "equipments",
    };

    if (action === "rejected" && status) {
        const sectionKey = statusToSectionMap[status];

        if (!sectionKey || !kyc[sectionKey]) {
            throw new Error("Invalid KYC status section");
        }
        kyc[sectionKey].complete = false;

        kyc.remark = remark || "KYC section verification failed";
        kyc.kycStatus = "rejected";
        kyc.complete = false;
        const fullName = kyc.goomerId?.name
        const mobile = kyc.goomerId?.mobile
        await kyc.save();

        await sendUserOTP({
            templateid: "1007208567877527387",
            mobile,
            template: smsTemplates.groomer_account_rejected,
            data: { name: fullName }
        });
        sendKycRejectedEmail(kyc.goomerId.email, kyc.personalDetails.fullName, remark);
    }
    if (action === "verified") {
        const mobile = kyc.goomerId?.mobile
        await sendUserOTP({
            templateid: "1007258800379336088",
            mobile,
            template: smsTemplates.groomer_account_approved,
        });
        sendKycVerifiedEmail(kyc.goomerId.email, kyc.personalDetails.fullName);
    }

    await kyc.save();

    return {
        message: `KYC has been ${action} successfully`,
        kycId: kyc._id,
        status: action
    };
};


export { createOrUpdateKycService, getAllKycService, kycChangeStatusService };
