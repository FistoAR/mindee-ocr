const mindee = require("mindee");
// for TS or modules:
// import * as mindee from "mindee";

const apiKey = "md_pYshP93Z5sPU07mahcxfMMDsQu6CLc6lIohqBvhj0D8";
const filePath = "./fisheye.jpg";
const modelId = "e1ba6610-b74d-41f7-9dfd-4efde0b643ba";

// Init a new client
const mindeeClient = new mindee.ClientV2({ apiKey: apiKey });

// Set inference parameters
const inferenceParams = {
  // ID of the model, required.
  modelId: modelId,

  // Options: set to `true` or `false` to override defaults

  // Enhance extraction accuracy with Retrieval-Augmented Generation.
  rag: undefined,
  // Extract the full text content from the document as strings.
  rawText: undefined,
  // Calculate bounding box polygons for all fields.
  polygon: undefined,
  // Boost the precision and accuracy of all extractions.
  // Calculate confidence scores for all fields.
  confidence: undefined,
};

// Load a file from disk
const inputSource = new mindee.PathInput({ inputPath: filePath });

// Send for processing
const response = mindeeClient.enqueueAndGetInference(
  inputSource,
  inferenceParams
);

// Handle the response Promise
response.then((resp) => {
  // print a string summary
  console.log(resp.inference.toString());
  
  // Access the result fields
//   const fields = response.inference.result.fields;
});
