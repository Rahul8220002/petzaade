import { TermAndCondition } from "../models/termAndCondition.model.js";
import slugify from "slugify"


export const createUpdateTermService = async (payload) => {
    const { _id, Title, Image, Content, status } = payload;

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

        const existing = await TermAndCondition.findOne();

        if (existing) {
            throw new Error("Term & Condition with  already exists please update the existing one");
        }
    }

    // ---------------- UPDATE ----------------
    if (_id) {
        const existingRecord = await TermAndCondition.findById(_id);
        if (!existingRecord) {
            throw new Error("Term & Condition not found");
        }

        const updateData = {
            ...(Title?.trim() && { Title: finalTitle, slug }),
            ...(Image !== undefined && { Image }),
            ...(Content !== undefined && { Content }),
            ...(status !== undefined && { status }),
        };

        return await TermAndCondition.findByIdAndUpdate(
            _id,
            updateData,
            { new: true }
        );
    }

    // ---------------- CREATE ----------------
    return await TermAndCondition.create({
        Title: finalTitle,
        slug,
        Image,
        status,
        Content,
    });
};


export const getAllTermService = async () => {
    const data = await TermAndCondition.findOne({}).sort({ createdAt: -1 });
    return data;
};

export const deleteTermService = async (id) => {
    const deleted = await TermAndCondition.findByIdAndDelete(id);

    if (!deleted) {
        throw new Error("Term & Condition not found");
    }

    return deleted;
};