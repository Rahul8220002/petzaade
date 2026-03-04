import { Nifidecrypt } from "../lib/encryptdecrypt.js";
import { PaymentOrder } from "../models/payment.order.js";
import { generateTransactionId } from "../util/globalfunction.js";

export const REFERRAL_MILESTONES = [
    { count: 1, reward: 100 },
    { count: 5, reward: 500 },
    { count: 10, reward: 1000 },
    { count: 15, reward: 1500 },
];

const transgationId = generateTransactionId();
const publicFunctionConfig = async (req, res) => {
    try {
        const { body } = req.body;
        const decryptData = Nifidecrypt(body)
        const createdOrder = new PaymentOrder({
            orderId: transgationId,
            data: JSON.stringify(decryptData),
            status: "pending",
        });
        await createdOrder.save();

    } catch (error) {
        return res.status(500).json({ success: false, message: "Something went wrong", error: error.message });
    }
}

export default publicFunctionConfig;