import fs from "fs";

/**
 * Convert image file to base64 string
 * @param {string} imagePath - Path to the image file
 * @returns {string} Base64 encoded image string
 */
export function convertImageToBase64(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    return imageBuffer.toString("base64");
  } catch (error) {
    console.error("File Helper Error:", error);
    throw new Error("Failed to read image file");
  }
}

/**
 * Delete a file (used for cleanup after processing)
 * @param {string} imagePath - Path to the file to delete
 */
export function deleteFile(imagePath) {
  try {
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  } catch (error) {
    console.error("File deletion error:", error);
  }
}
