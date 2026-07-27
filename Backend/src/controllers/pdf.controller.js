import { processPdfUpload } from "../services/pdf.service.js";
import Document from "../models/Document.js";
import { deleteDocumentVectors } from "../services/pinecone.service.js";

export async function uploadPdf(req, res, next) {
  try {
    const result = await processPdfUpload({
      file: req.file,
      createdBy: req.user?.id || "anonymous",
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listDocuments(req, res, next) {
  try {
    const documents = await Document.find({ createdBy: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, documents });
  } catch (error) {
    next(error);
  }
}

export async function getDocument(req, res, next) {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });
    if (!document) {
      const error = new Error("Document not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({ success: true, document });
  } catch (error) {
    next(error);
  }
}

export async function deleteDocument(req, res, next) {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });
    if (!document) {
      const error = new Error("Document not found");
      error.statusCode = 404;
      throw error;
    }

    await deleteDocumentVectors({
      namespace: document.namespace,
      documentId: document._id.toString(),
    });
    await Document.deleteOne({ _id: document._id });

    res.status(200).json({ success: true, message: "Document removed" });
  } catch (error) {
    next(error);
  }
}
