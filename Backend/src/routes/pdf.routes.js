import { Router } from "express";
import { uploadSinglePdf } from "../middlewares/upload.middleware.js";
import {
  uploadPdf,
  listDocuments,
  getDocument,
  deleteDocument,
} from "../controllers/pdf.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/upload", authUser, uploadSinglePdf, uploadPdf);
router.get("/documents", authUser, listDocuments);
router.get("/document/:id", authUser, getDocument);
router.delete("/document/:id", authUser, deleteDocument);

export default router;
