import mongoose from "mongoose";
import { CMS } from "../../models/cms.model.js";
import { nanoid } from "nanoid";

const upsertCmsSectionService = async ({ pageName, section }) => {
    if (!pageName || !section?.type || !section?.data) {
        throw new Error("pageName and section with type and data are required");
    }
  
    let cms = await CMS.findOne({ pageName });

    // First-time section insert
    const assignIds = (cards) =>
        Array.isArray(cards)
            ? cards.map((card) => ({ id: card.id || nanoid(), ...card }))
            : [];

    if (!cms) {
        section.data.cards = assignIds(section.data.cards);
        cms = await CMS.create({
            pageName,
            content: {
                sections: [section],
            },
        });
        return cms;
    }

    if (!Array.isArray(cms.content.sections)) cms.content.sections = [];

    const index = cms.content.sections.findIndex((s) => s?.type === section.type);

    if (index !== -1) {
        const existingCards = cms.content.sections[index].data.cards || [];
        const incomingCards = assignIds(section.data.cards || []);

        const mergedCards = [...existingCards];
        incomingCards.forEach((card) => {
            if (!mergedCards.find((c) => c.id === card.id)) mergedCards.push(card);
        });

        cms.content.sections[index].data = {
            ...section.data,
            cards: mergedCards,
        };
    } else {
        section.data.cards = assignIds(section.data.cards);
        cms.content.sections.push(section);
    }

    await cms.save();
    return cms;
};

const getCmsService = async ({ pageName }) => {
    try {
        const cms = await CMS.findOne({ pageName });

        if (!cms) {
            throw new Error("CMS page not found");
        }
        return { success: true, cms };
    } catch (error) {
        throw error;
    }
};

const getallcmsService = async () => {
    try {
        const cmsPages = await CMS.find({}).lean();
        return { success: true, cmsPages };
    } catch (error) {
        throw error;
    }
};

const deleteCmsCardService = async ({
    pageName,
    sectionType,
    cardId,
}) => {
    const cms = await CMS.findOne({ pageName });

    if (!cms) throw new Error("Page not found");

    const section = cms.content.sections.find(
        (s) => s.type === sectionType
    );

    if (!section) throw new Error("Section not found");

    if (!Array.isArray(section.data.cards)) throw new Error("No cards in this section");

    const initialLength = section.data.cards.length;

    section.data.cards = section.data.cards.filter(
        (card) => card.id?.toString() !== cardId?.toString()
    );

    if (section.data.cards.length === initialLength) {
        throw new Error("Card not found");
    }

    cms.markModified("content.sections");

    await cms.save();
    return { success: true, cms };
};

const addCardToSectionService = async ({ pageName, sectionType, cardData }) => {
    const cms = await CMS.findOne({ pageName });
    if (!cms) throw new Error("Page not found");

    const section = cms.content.sections.find((s) => s.type === sectionType);
    if (!section) throw new Error("Section not found");

    if (!Array.isArray(section.data.cards)) section.data.cards = [];

    const cardWithId = { id: nanoid(), ...cardData };
    section.data.cards.push(cardWithId);

    cms.markModified("content.sections");
    await cms.save();
    return cardWithId;
};

const deleteCmsSectionService = async ({ pageName, sectionId }) => {
    const cms = await CMS.findOneAndUpdate(
        {
            pageName,
            "content.sections._id": new mongoose.Types.ObjectId(sectionId),
        },
        {
            $pull: {
                "content.sections": { _id: sectionId },
            },
        },
        { new: true }
    );

    if (!cms) {
        throw new Error("Page or section not found");
    }

    return cms;
};

const deleteCmsPageService = async ({ _id }) => {
    const cms = await CMS.findByIdAndDelete(_id);
    if (!cms) {
        throw new Error("Page or section not found");
    }

    return { success: true, cms };
};

const updateCmsCardService = async ({
    pageName,
    sectionType,
    cardId,
    updateData,
}) => {

    const cms = await CMS.findOne({ pageName });
    if (!cms) throw new Error("Page not found");

    const section = cms.content.sections.find(
        (s) => s.type === sectionType
    );
    if (!section) throw new Error("Section not found");

    if (!Array.isArray(section.data.cards)) {
        throw new Error("No cards in this section");
    }

    const cardIndex = section.data.cards.findIndex(
        (card) => card.id?.toString() === cardId?.toString()
    );

    if (cardIndex === -1) {
        throw new Error("Card not found");
    }

    section.data.cards[cardIndex] = {
        ...section.data.cards[cardIndex],
        ...updateData,
    };

    cms.markModified("content.sections");

    await cms.save();

    return {
        success: true,
        card: section.data.cards[cardIndex],
    };
};

export {
    upsertCmsSectionService,
    deleteCmsSectionService,
    getCmsService,
    getallcmsService,
    deleteCmsCardService,
    addCardToSectionService,
    deleteCmsPageService,
    updateCmsCardService
};