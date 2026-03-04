import { PrivacyPolicy } from "../models/privacyPolicy.model.js";
import slugify from "slugify"

export const createUpdatePrivacyPolicyService = async (payload) => {
    const { _id, Title, Content, status } = payload;


    // ---------------- CREATE ----------------
    if (!_id && !Title?.trim()) {
        throw new Error("Title is required");
    }

    let slug;
    let finalTitle;

    // Generate slug ONLY if Title exists
    if (!_id) {
        finalTitle = Title.trim();
        slug = slugify(finalTitle, {
            lower: true,
            strict: true,
        });

        const existing = await PrivacyPolicy.findOne();

        if (existing) {
            throw new Error("Privacy Policy already exists please update the existing one");
        }
    }

    // ---------------- UPDATE ----------------
    if (_id) {
        const existingRecord = await PrivacyPolicy.findById(_id);
        if (!existingRecord) {
            throw new Error("Privacy Policy not found");
        }

        const updateData = {
            ...(Title?.trim() !== undefined && { Title }),
            ...(Content !== undefined && { Content }),
            ...(status !== undefined && { status }),
        };

        return await PrivacyPolicy.findByIdAndUpdate(
            _id,
            updateData,
            { new: true }
        );
    }

    // ---------------- CREATE ----------------
    return await PrivacyPolicy.create({
        Title: finalTitle,
        slug,
        status,
        Content,
    });
};

export const getAllPrivacyPolicyService = async () => {
    const data = await PrivacyPolicy.findOne({}).sort({ createdAt: -1 });
    return data;
};

export const deletePrivacyPolicyService = async (id) => {
    const deleted = await PrivacyPolicy.findByIdAndDelete(id);

    if (!deleted) {
        throw new Error("Privacy Policy not found");
    }

    return deleted;
};