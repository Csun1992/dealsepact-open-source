import {
  getDefaultOutline,
  OUTLINE_KEY,
  SubsectionTemplateConfig,
  type FixedSubsectionTemplateConfig,
} from "~/lib/types/default-outline";
import Flask from "~/server/api/flask";
import * as fs from "fs";
import { ImageSources } from "~/server/api/agents/images-indexing";
import { type ImageCategories } from "~/lib/types/image";
import {
  cosineDistance,
  getTextEmbeddings,
} from "~/server/api/ai-calls/ai-embedding-utils";
import { ProjectUncheckedCreateWithoutSeller_logoInputSchema } from "prisma/generated/zod";
import { filterNulls } from "~/lib/utils/array-util";

function hasIntersection<T>(a: T[], b: T[]): boolean {
  const setB = new Set(b);
  return a.some((item) => setB.has(item));
}

function createOutlineStrings(
  outline: Record<string, FixedSubsectionTemplateConfig>,
): string[] {
  return Object.entries(outline).map(([key, subsectionConfigs]) => {
    // Process each SubsectionTemplateConfig (each element in the array)
    const combinedSubsections = subsectionConfigs
      .map((subsection) => {
        // Use the title if available
        const titlePart = subsection.title ? subsection.title : "";
        // For each content item, concatenate instruction and description
        const contentParts = subsection.content
          .map((contentItem) => {
            return `${contentItem.instruction} ${contentItem.description}`;
          })
          .join(" ");
        // Return the combined string for this subsection
        return `${titlePart} ${contentParts}`.trim();
      })
      .join(" ");

    // Return the key plus all combined subsections for that key
    return `${key} ${combinedSubsections}`.trim();
  });
}

const DEFAULT_OUTLINE = getDefaultOutline(false, OUTLINE_KEY.DEFAULT);
const outlineDescription = createOutlineStrings(DEFAULT_OUTLINE);
const outlineEmbeddings = await getTextEmbeddings(outlineDescription);
const sections = Object.keys(DEFAULT_OUTLINE);
const companyDescriptionMLF =
  "Modern Line Furniture is a prominent manufacturer of high-quality commercial furniture, specializing in the hospitality industry. With over 20 years of experience, the company is known for its durable and versatile furniture, proudly manufactured in New Jersey, USA. They offer a wide range of products including restaurant furniture, lounge seating, outdoor furniture, and custom-made pieces, all designed to meet the specific needs of high-traffic public areas such as restaurants, nightclubs, lounges, and casinos.\n\nThe company emphasizes the use of locally sourced materials, ensuring superior quality compared to competitors who rely on imported products. Their product offerings include restaurant booths, bar stools, tables, modular sofas, and club chairs, all available in various finishes and customizable to match specific decor requirements. Modern Line Furniture also provides wholesale prices and custom options, making them a preferred partner for businesses in the hospitality sector.\n\nNotable product lines include the THINSCAPE® Performance Tops, which offer modern, ultra-thin, and sleek surfaces with high durability and easy maintenance, suitable for a variety of commercial spaces. The company also offers Formica® and Wilsonart® laminates, known for their resistance to stains, high temperatures, and wear, making them ideal for hospitality, healthcare, and industrial applications.\n\nModern Line Furniture is committed to customer satisfaction, providing professional customer service and timely delivery. They offer financing options and bulk discounts for commercial clients, with a minimum purchase requirement of $7,000. The company is a member of BIFMA, ensuring adherence to industry standards for commercial furniture.\n\nTheir production capabilities include woodworking, upholstery, and the use of various materials such as wood, metal, vinyl, leather, and laminates. The company prides itself on its ability to create custom furniture solutions, tailored to the specific needs and specifications of their clients. With a focus on quality, durability, and customer service, Modern Line Furniture continues to be a leader in the commercial furniture industry.";
let outlinePrompt = "";
Object.entries(DEFAULT_OUTLINE).map(([section, outline]) => {
  outlinePrompt += `# Section: ${section}\n`;
  outline.map((subsection, index) => {
    outlinePrompt =
      outlinePrompt +
      `## Subsection ${index + 1}: ${subsection.title}\n` +
      `#### Description: ${subsection.content.map((c) => c.description).join(";")}\n`;
  });
  outlinePrompt = outlinePrompt + "\n\n";
});
outlinePrompt += `# Section: Photo Gallery\n## Subsection 1: Photos related to the business\n#### Description: All the high quality photos that shows different aspect of the business\n`;
const files = [
  "pic1.png",
  "pic2.png",
  "pic3.png",
  "pic4.png",
  "pic5.png",
  "pic6.png",
  "pic7.png",
  "pic8.png",
  "pic9.png",
  "pic10.png",
  "pic11.png",
  "pic12.png",
  "pic13.png",
  "pic14.png",
  "pic15.png",
  "pic16.png",
  "pic17.png",
  "pic18.png",
  "pic19.png",
  "pic20.png",
  "pic21.png",
  "pic22.png",
  "pic23.png",
  "pic24.png",
  "pic25.png",
  "pic26.png",
  "pic27.png",
  "pic28.png",
  "pic29.png",
  "pic30.png",
  "pic31.png",
  "pic32.png",
  "pic33.png",
  "pic34.png",
  "pic35.png",
  "pic36.png",
];

type ImageEvalAnswerType = {
  category: ImageCategories[];
  isPhoto: boolean;
  isLocationMap: boolean;
};
// Evaluation standard:
// If the classification matches with the first element in the category array, it gets 1 point
// 0.6 points for match the 2nd one
// 0.2 points for match the 3rd one
// 0 for not matching any
const imageEvaluationTarget = [
  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Business Overview"], //pic1
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Financial Overview", "Executive Summary"], //pic2
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Business Overview"], //pic3
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Sales and Marketing"], //pic4
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Business Overview", "Products and Services"], //pic5
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Business Overview"], //pic6
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Sales and Marketing", "Business Overview"], //pic7
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Sales and Marketing", "Business Overview"], //pic8
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Sales and Marketing", "Business Overview"], //pic9
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Sales and Marketing", "Business Overview"], //pic10
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Sales and Marketing", "Business Overview"], //pic11
  },

  {
    isPhoto: false,
    isLocationMap: false,
    category: ["Products and Services"], //pic12
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Operations"], //pic13
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Operations"], //pic14
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Operations"], //pic15
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Operations"], //pic16
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Operations"], //pic17
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic18
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic19
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic20
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic21
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic22
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic23
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic24
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic25
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic26
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic27
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic28
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic29
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Business Overview"], //pic30
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic31
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic32
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic33
  },

  {
    isPhoto: true,
    isLocationMap: false,
    category: ["Products and Services"], //pic34
  },

  {
    isPhoto: false,
    isLocationMap: true,
    category: ["Business Overview", "Executive Summary"], //pic35
  },

  {
    isPhoto: false,
    isLocationMap: true,
    category: ["Business Overview", "Executive Summary"], //pic36
  },
];

const fileNameToTargetResultMap = new Map(
  files.map((key, index) => [key, imageEvaluationTarget[index]]),
);

export default async function main() {
  const evaluationResults = await Promise.all(
    files.map(async (file) => {
      const filePath = `./src/scripts/evals/image-eval/${file}`;
      const fileBuffer = fs.readFileSync(filePath);
      // const targetResult = fileNameToTargetResultMap.get(file)!;
      const predResult = await Flask.classifyImages(
        fileBuffer,
        file,
        companyDescriptionMLF,
        outlinePrompt,
        sections,
        "image/png",
        ImageSources.FILES_UPLOAD,
      );
      if (predResult == null) {
        return {
          isPhoto: false,
          isLocationMap: false,
          isLogo: false,
          description: "",
          width: 100,
          height: 100,
          imageSection: "",
        };
      }
      console.log("---");
      console.log(file, predResult.description);
      return predResult;
      // if (predResult == null) {
      //   return {
      //     photoClassificationResult: 0,
      //     mapClassificationResult: 0,
      //     categoryClassificationResult: 0,
      //   };
      // }

      // let photoClassificationResult = 0;
      // let mapClassificationResult = 0;
      // let categoryClassificationResult = 0;
      // if (targetResult.isPhoto === predResult.isPhoto) {
      //   photoClassificationResult = 1;
      // } else {
      //   console.log(`isPhoto is wrong for image ${file}`);
      // }
      // if (targetResult.isLocationMap === predResult.isLocationMap) {
      //   mapClassificationResult = 1;
      // } else {
      //   console.log(`isLocationMap is wrong for image ${file}`);
      // }
      // const rank = targetResult.category.indexOf(predResult.imageCategories);
      // if (rank !== -1) {
      //   categoryClassificationResult = Math.max(1 - rank * 0.4, 0);
      // } else {
      //   console.log(
      //     `category is wrong for image ${file}. Supposed to be ${targetResult.category.join(", ")}. But classified as ${predResult.imageCategories}`,
      //   );
      // }
      // return {
      //   photoClassificationResult,
      //   mapClassificationResult,
      //   categoryClassificationResult,
      // };
    }),
  );
  // const embeddings = await getTextEmbeddings(
  //   evaluationResults.map((result) => result?.description),
  // );
  // const topSections = await Promise.all(
  //   embeddings.map(async (imageEmbedding) => {
  //     const distances = outlineEmbeddings.map((outlineEmbedding) =>
  //       cosineDistance(outlineEmbedding, imageEmbedding),
  //     );
  //     const indexedDistances = distances.map((value, index) => ({
  //       value,
  //       index,
  //     }));
  //     indexedDistances.sort((a, b) => a.value - b.value);
  //     const topThreeIndices = indexedDistances
  //       .slice(0, 3)
  //       .map((item) => item.index);
  //     const topSections = topThreeIndices.map((idx) => sections[idx]);
  //     return topSections;
  //   }),
  // );
  // if (topSections.length != imageEvaluationTarget.length) {
  //   throw new Error("mismatched");
  // }
  const topSections = evaluationResults.map((result) => result.imageSection);
  const result = topSections.map((item, index) => {
    const target = imageEvaluationTarget[index]?.category;
    // const inter = hasIntersection(item, target);
    if (target?.includes(item)) {
      console.log(`For ${index + 1}th element, it worked!`);
    } else {
      console.log(
        `Target is ${JSON.stringify(target)} but classification is ${JSON.stringify(item)}`,
      );
    }
  });

  // const {
  //   photoClassificationScore,
  //   mapClassificationScore,
  //   categoryClassificationScore,
  // } = evaluationResults.reduce(
  //   (acc, item) => ({
  //     photoClassificationScore:
  //       acc.photoClassificationScore + item.photoClassificationResult,
  //     mapClassificationScore:
  //       acc.mapClassificationScore + item.mapClassificationResult,
  //     categoryClassificationScore:
  //       acc.categoryClassificationScore + item.categoryClassificationResult,
  //   }),
  //   {
  //     photoClassificationScore: 0,
  //     mapClassificationScore: 0,
  //     categoryClassificationScore: 0,
  //   },
  // );
  // console.log("\n\n\n\n");
  // console.log(`photoClassificationScore: ${((photoClassificationScore / files.length) * 100).toFixed(2)}%;
  // mapClassificationScore: ${((mapClassificationScore / files.length) * 100).toFixed(2)}%;
  // categoryClassificationScore: ${((categoryClassificationScore / files.length) * 100).toFixed(2)}%;`);
}
