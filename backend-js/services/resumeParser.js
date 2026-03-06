import pdfParse from 'pdf-parse';
import fs from 'fs/promises';

export const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    const lines = data.text.split('\n').map(line => line.trim()).filter(line => line);
    return lines;
  } catch (error) {
    console.error('[ResumeParser] Error reading PDF:', error);
    return [];
  }
};

export const extractTextFromBytes = async (fileBuffer) => {
  try {
    const data = await pdfParse(fileBuffer);
    const lines = data.text.split('\n').map(line => line.trim()).filter(line => line);
    return lines;
  } catch (error) {
    console.error('[ResumeParser] Error reading PDF bytes:', error);
    return [];
  }
};

export const getFullText = (lines) => {
  return lines.join(' ');
};
