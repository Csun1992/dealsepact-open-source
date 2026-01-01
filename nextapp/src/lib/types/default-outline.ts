import { z } from "zod";
import { ChartWithPlaceholdersSchema } from "~/lib/types/agent";

export enum DocumentType {
  INCOME_STATEMENT = "INCOME_STATEMENT",
  BALANCE_SHEET = "BALANCE_SHEET",
  OTHER_TYPE = "OTHER_TYPE",
}

export function getPastNYears(n: number, options = { includeYtd: false }) {
  const currentYear = new Date().getFullYear();
  const latestYear = options.includeYtd ? currentYear : currentYear - 1;
  return Array.from(new Array(n))
    .map((_, idx) =>
      options.includeYtd && idx === 0
        ? `${latestYear} (YTD)`
        : (latestYear - idx).toString(),
    )
    .reverse();
}

function getPastNYearsString(n: number, options = { includeYtd: false }) {
  const pastNYears: (number | string)[] = getPastNYears(n, options);
  if (options.includeYtd) {
    pastNYears[pastNYears.length - 1] = `${pastNYears.at(-1)} (YTD)`;
  }
  return pastNYears.join(", ");
}

export const FormatSchema = z.enum([
  "table",
  "paragraphs",
  "bullet points",
  "line chart",
  "bar chart",
  "pie chart",
]);
export type SectionContentFormatType = z.infer<typeof FormatSchema>;

export function isChartOrTableFormat(format: SectionContentFormatType) {
  return ["table", "line chart", "bar chart", "pie chart"].includes(format);
}

export const DocumentTypeReferenceSchema = z.object({
  type: z.union([
    z.literal(DocumentType.BALANCE_SHEET),
    z.literal(DocumentType.INCOME_STATEMENT),
  ]),
  yearsInConsideration: z.array(z.string()),
});

export const SubsectionContentSchema = z.object({
  format: FormatSchema,
  instruction: z.string(),
  documentTypeReference: DocumentTypeReferenceSchema.optional(),
  chart: ChartWithPlaceholdersSchema.optional(),
  instructionAsContentConstant: z.boolean().optional(),
});
export type SubsectionContent = z.infer<typeof SubsectionContentSchema>;
export const SectionGenerationOutlineSchema = z.array(
  z.object({
    title: z.string().or(z.null()),
    content: z.array(SubsectionContentSchema),
  }),
);

export const FormatEnumToText: Record<SectionContentFormatType, string> = {
  table: "Table",
  paragraphs: "Paragraph",
  "bullet points": "Bullet Points",
  "line chart": "Line Chart",
  "bar chart": "Bar Chart",
  "pie chart": "Pie Chart",
};

export type SubsectionContentTemplateConfig = {
  format: SectionContentFormatType;
  formatOptions: SectionContentFormatType[];
  instruction: string | ((redaction: boolean) => string);
  description: string;
  documentTypeReference?: z.infer<typeof DocumentTypeReferenceSchema>;
  instructionAsContentConstant?: boolean;
};
export type SubsectionTemplateConfig = {
  title: string | null;
  content: SubsectionContentTemplateConfig[];
}[];

type FixedSubsectionContentTemplateConfig = Omit<
  SubsectionContentTemplateConfig,
  "instruction"
> & {
  instruction: string;
};

export type FixedSubsectionTemplateConfig = {
  title: string | null;
  content: FixedSubsectionContentTemplateConfig[];
}[];

export type ProcessedSubsectionContentTemplateConfig = Omit<
  SubsectionContentTemplateConfig,
  "instruction"
> & {
  instruction: string;
};

export type ProcessedSubsectionTemplateConfig = {
  title: string | null;
  content: ProcessedSubsectionContentTemplateConfig[];
}[];

export type SectionGenerationOutline = z.infer<
  typeof SectionGenerationOutlineSchema
>;

export const DAN_FINANCIALS_YEARS = 5;
const DAN_OUTLINE: Record<string, SubsectionTemplateConfig> = {
  ["Executive Summary"]: [
    {
      title: null,
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result = `
Present a table summarizing the key business highlights, with one row for each of:
  - Business Description
  - Estabished Year
  ${redaction ? "-Location: give only the state/province/region and country for location" : "- Location"}
  - Lease Details
  - Industry
  - Company Structure
  - Operating Hours
  ${redaction ? "Equity Split: do not use Owners actual names, instead use 'Owner 1', 'Owner 2' etc instead" : "- Owners Name/Equity Split"}
  - Number of Employees
  - Reason for Sale

${redaction ? "IMPORTANT: do not use names of the business" : ""}
      `.trim();
            return result;
          },
          description: "Main highlights of the business",
        },
      ],
    },
  ],
  ["Business Overview"]: [
    {
      title: "Company Profile",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result =
              `Summarize the history and nature of the business in a few paragraphs.
        ${redaction ? "-Business Name: Use 'The business' instead of actual business name for confidential reasons\n- Location: Only give the state and country of location and state whether it is leased or owned" : "- Business name\n- Location (whether leased or owned)"}
        ${
          redaction
            ? `IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
            Do NOT mention specific product and services, but mention their categories. Ex. instead of mentioning Big Mac, mention Burger instead`
            : ""
        }
      `.trim();
            return result;
          },
          description: "Overview of the company's background",
        },
      ],
    },
    {
      title: "Ownership",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result =
              `Present a table identifying the owner(s) and the equity structures (who owns how many shares of the business). The table should include:
        ${redaction ? "-Owner Name: do NOT use the actual owner's name for confidential reasons, use 'Owner 1', 'Owner 2' etc instead" : "- Owner Name"}
        - Percentage Ownership
        - Role in the Business
      `.trim();
            return result;
          },
          description: "List of owners and their ownership percentages",
        },
      ],
    },
    {
      title: "Location",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Write only the state and country that the business resides in. Talk about any benefits of the location(s). Talk about the lease/ownership of the location(s) and include other details that are available (square footage, convenience for customers, etc...).
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.`.trim()
              : `State the address as well as neighborhood(s) the business resides in. Talk about any benefits of the location(s). Talk about the lease/ownership of the location(s) and include other details that are available (square footage, convenience for customers, etc...).`.trim();
            return result;
          },
          description: "Advantages of the business' location",
        },
      ],
    },
  ],
  ["Key Highlights"]: [
    {
      title: null,
      content: [
        {
          format: "bullet points",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Describe the opportunities available, growth potential, and key reasons why a prospective buyer should consider acquiring this business.
            IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
            Do NOT mention specific product and services, but mention their categories. Ex. instead of mentioning Big Mac, mention Burger instead`.trim()
              : "Describe the opportunities available, growth potential, and key reasons why a prospective buyer should consider acquiring this business.";
            return result;
          },
          description: "Growth opportunities and reasons to buy",
        },
      ],
    },
  ],
  ["Products and Services"]: [
    {
      title: "Overview",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result =
              `Identify the top products/services of the business and describe them. If the business has many products and services group them into categories. If the business only has a few products/services list them all. Aim to have no more than 8 rows. The table should include:
    ${redaction ? "- Category (Product/Service Name): Do NOT give exact/specific names of product or services, only categories for confidential purposes. Ex. instead of mentioning products like Big Mac, just mention Burger" : "- Category (Product/Service Name)"}
    - Brief Description

Simplify the table headers based on available information. They should be as short as possible to describe available information.
      `.trim();
            return result;
          },
          description: "Summary of each product",
        },
      ],
    },
    {
      title: "Clients",
      content: [
        {
          format: "bullet points",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Describe the type of customers this business serves, including:
        - Industry sectors they belong to
        - Total number of customers per year
        IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
      `.trim()
              : `Describe the type of customers this business serves, including:
        - Industry sectors they belong to
        - Total number of customers per year
      `.trim();
            return result;
          },
          description: "Total number of customers and types of customers",
        },
      ],
    },
  ],
  ["Internal Structure"]: [
    {
      title: null,
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean) =>
            `
How does the business operate? What systems and processes have been put in the place for smooth business operation?
${
  !redaction
    ? ""
    : `
IMPORTANT: Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidentiality reasons.
`
}
      `.trim(),
          description:
            "Systems and processes put in place to run the business successfully",
        },
      ],
    },
  ],
  ["Key Personnel"]: [
    {
      title: null,
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result =
              `Identify the key personnel in the business and their roles. The table should include:
        ${redaction ? "- - Key Personnel Name: Do NOT use the actual name of the key personnels. Use 'Employee 1', 'Employee 2' etc instead for confidentiality reasons" : "- Key Personnel Name"}
        - Background
        - Department
      `.trim();
            return result;
          },
          description:
            "Overview of main staff, their experiences and backgrounds as well as their responsibilities within the business",
        },
      ],
    },
  ],
  ["Market Overview"]: [
    {
      title: "Industry Trends",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Elaborate on the current industry landscape in terms of total size. Describe the key challenges and opportunities within the industry.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
              `.trim()
              : "Elaborate on the current industry landscape in terms of total size. Describe the key challenges and opportunities within the industry.";
            return result;
          },
          description: "Major industry developments and challenges",
        },
      ],
    },
    {
      title: "Market Size",
      content: [
        {
          format: "bar chart",
          formatOptions: ["paragraphs", "bullet points", "table", "bar chart"],
          instruction:
            "Show the market growth over the last 5 years and the projected future growth.",
          description: "Historic and projected market growth figures",
        },
      ],
    },
    {
      title: "Competitive Landscape",
      content: [
        {
          format: "bullet points",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Elaborate on some major competitors of the business and the company’s competitive advantages, including how it differentiates itself from the competition.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
              `.trim()
              : "Elaborate on some major competitors of the business and the company’s competitive advantages, including how it differentiates itself from the competition.";
            return result;
          },
          description: "Key competitors and business advantages",
        },
      ],
    },
  ],
  ["Financial Overview"]: [
    {
      title: "Historical Income Statement Summary",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Present a historical income statement summary for ${getPastNYearsString(DAN_FINANCIALS_YEARS)} with one column per year and one row for each of:
      - Revenue
      - Cost of Goods Sold (COGS) 
      - Gross Profit
      - Operating Expenses
      - Net Income
      - Add Backs
      - Seller Discretionary Earnings (SDE) / Adjusted EBITDA
    `.trim(),
          description: "Income trends and profitability over multiple years",
          documentTypeReference: {
            type: DocumentType.INCOME_STATEMENT,
            yearsInConsideration: getPastNYears(DAN_FINANCIALS_YEARS),
          },
        },
      ],
    },
  ],
  ["Financial Trends"]: [
    {
      title: "Revenue Trends (Sales)",
      content: [
        {
          format: "bar chart",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Create a bar chart representing a y-axis of historical revenue trend for ${getPastNYearsString(DAN_FINANCIALS_YEARS)} with x-axis being years"
    `.trim(),
          description: "Income trends and profitability over multiple years",
          documentTypeReference: {
            type: DocumentType.INCOME_STATEMENT,
            yearsInConsideration: getPastNYears(DAN_FINANCIALS_YEARS),
          },
        },
      ],
    },
    {
      title: "EBITDA Trends",
      content: [
        {
          format: "bar chart",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Create a bar chart representing a y-axis of EBITDA trend for ${getPastNYearsString(DAN_FINANCIALS_YEARS)} with x-axis being years"
    `.trim(),
          description: "Income trends and profitability over multiple years",
          documentTypeReference: {
            type: DocumentType.INCOME_STATEMENT,
            yearsInConsideration: getPastNYears(DAN_FINANCIALS_YEARS),
          },
        },
      ],
    },
    {
      title: "SDE Trends",
      content: [
        {
          format: "bar chart",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Create a bar chart representing a y-axis of SDE trend for ${getPastNYearsString(DAN_FINANCIALS_YEARS)} with x-axis being years"
    `.trim(),
          description: "Income trends and profitability over multiple years",
          documentTypeReference: {
            type: DocumentType.INCOME_STATEMENT,
            yearsInConsideration: getPastNYears(DAN_FINANCIALS_YEARS),
          },
        },
      ],
    },
  ],
  ["Offering Scenario"]: [
    {
      title: null,
      content: [
        {
          instruction: `Paste your example here.`.trim(),
          format: "paragraphs",
          formatOptions: ["paragraphs"],
          description: "Example offering scenario",
          instructionAsContentConstant: true,
        },
      ],
    },
  ],
  ["Purchasing Scenario Example"]: [
    {
      title: null,
      content: [
        {
          instruction: `Paste your example here.`.trim(),
          format: "paragraphs",
          formatOptions: ["paragraphs"],
          description: "Example purchase scenario",
          instructionAsContentConstant: true,
        },
      ],
    },
  ],
  ["Investment Analysis"]: [
    {
      title: "Simple Rate of Return",
      content: [
        {
          instruction:
            `This figure of merit indicates the rate of return derived from an investment when the timing of cash flows is not
 considered. It is estimated that an investment in this business offering, after an Owner’s salary of $\\_\\_\\_,\\_\\_\\_
 would represent a simple rate of return of \\_\\_.\\_\\_%\\*.
 
 
 \\* Owner’s Cash Flow $\\_\\_\\_,\\_\\_\\_ less $\\_\\_\\_,\\_\\_\\_ Estimated Owner’s Salary divided by Total Purchase Price Estimated
 at $\\_\\_\\_,\\_\\_\\_.`.trim(),
          format: "paragraphs",
          formatOptions: ["paragraphs"],
          description: "Simple rate of returns analysis",
          instructionAsContentConstant: true,
        },
      ],
    },
    {
      title: "Return on Invested Capital",
      content: [
        {
          instruction:
            `Return on invested capital reflects the simple rate of return of an investment as viewed from the perspective of
 a passive investor. ROIC is calculated by dividing the business cash flow net of Owner’s salary of $\\_\\_\\_,\\_\\_\\_ and
 debt service on a SBA Guaranteed Bank Loan and Seller’s note. The ROIC of this investment is estimated to be
 \\_\\_\\_.\\_%\\*. This does not take into consideration optimum transaction design that could increase the ROIC.
 
 
 \\* Owner’s Cash Flow $\\_\\_\\_,\\_\\_\\_ less $\\_\\_\\_,\\_\\_\\_ Estimated Owner’s Salary and less $\\_\\_\\_,\\_\\_\\_ annual Bank and Seller
 Note Debt Service divided by Cash Down Payment of $\\_\\_\\_,\\_\\_\\_.`.trim(),
          format: "paragraphs",
          formatOptions: ["paragraphs"],
          description: "ROIC analysis",
          instructionAsContentConstant: true,
        },
      ],
    },
  ],
};

const DEFAULT_OUTLINE: Record<string, SubsectionTemplateConfig> = {
  ["Executive Summary"]: [
    {
      title: "Key Highlights",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result =
              `Present a table summarizing the key business highlights, with one row for each of:
        ${redaction ? "" : "- Business Name\n- Established Year"}
        ${redaction ? "-Location: give only the state and country for location" : "- Location"}
        - Lease Details
        - Industry
        - Company Structure
        - Operating Hours
        ${redaction ? "" : "- Website"}
        ${redaction ? "Equaity Split:do not use Owners actual names, instead use 'Owner 1', 'Owner 2' etc instead" : "- Owners Name/Equity Split"}
        - Number of Employees
        - Inventory
        - Reason for Sale
      `.trim();
            return result;
          },
          description: "Main highlights of the business",
        },
      ],
    },
    {
      title: "Financial Summary",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Present a financial summary table for the years ${getPastNYearsString(3)}, with one column per year and one row for each of:
        - Revenue
        - Cost of Goods Sold (COGS)
        - Gross Profit
        - Expenses
        - Net Income
        - Add Backs
        - Seller's Discretionary Earnings (SDE)
      `.trim(),
          description: "Core financials across three years",
          documentTypeReference: {
            type: DocumentType.INCOME_STATEMENT,
            yearsInConsideration: getPastNYears(3),
          },
        },
      ],
    },
    {
      title: "Acquisition Highlights",
      content: [
        {
          format: "bullet points",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Describe the opportunities available, growth potential, and key reasons why a prospective buyer should consider acquiring this business.
            IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
            Do NOT mention specific product and services, but mention their categories. Ex. instead of mentioning Big Mac, mention Burger instead`.trim()
              : "Describe the opportunities available, growth potential, and key reasons why a prospective buyer should consider acquiring this business.";
            return result;
          },
          description: "Growth opportunities and reasons to buy",
        },
      ],
    },
  ],
  ["Business Overview"]: [
    {
      title: "Company Profile",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = `Mention the core details of the business, including:
        ${redaction ? "-Business Name: Use 'The business' instead of actual business name for confidential reasons\n- Location: Only give the state and country of location and state whether it is leased or owned" : "- Business name\n- Location (whether leased or owned)"}
        - Hours of operation
        - Corporate structure
        - Business activities
        - A brief history, such as how it started
        ${
          redaction
            ? `IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
            Do NOT mention specific product and services, but mention their categories. Ex. instead of mentioning Big Mac, mention Burger instead`
            : ""
        }
      `.trim();
            return result;
          },
          description: "Overview of the company's background",
        },
      ],
    },
    {
      title: "Location",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Write only the state and country that the business resides in. Talk about any benefits of the location(s). Talk about the lease/ownership of the location(s) and include other details that are available (square footage, convenience for customers, etc...).
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.`.trim()
              : `State the address as well as neighborhood(s) the business resides in. Talk about any benefits of the location(s). Talk about the lease/ownership of the location(s) and include other details that are available (square footage, convenience for customers, etc...).`.trim();
            return result;
          },
          description: "Advantages of the business' location",
        },
      ],
    },
    {
      title: "Ownership",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result =
              `Present a table identifying the owner(s) and the equity structures (who owns how many shares of the business). The table should include:
        ${redaction ? "-Owner Name: do NOT use the actual owner's name for confidential reasons, use 'Owner 1', 'Owner 2' etc instead" : "- Owner Name"}
        - Percentage Ownership
        - Role in the Business
      `.trim();
            return result;
          },
          description: "List of owners and their ownership percentages",
        },
      ],
    },
  ],
  ["Products and Services"]: [
    {
      title: "Overview",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result =
              `Identify the top products/services of the business and describe them. If the business has many products and services group them into categories. If the business only has a few products/services list them all. Aim to have no more than 8 rows. The table should include:
    ${redaction ? "- Category (Product/Service Name): Do NOT give exact/specific names of product or services, only categories for confidential purposes. Ex. instead of mentioning products like Big Mac, just mention Burger" : "- Category (Product/Service Name)"}
    - Brief Description

Simplify the table headers based on available information. They should be as short as possible to describe available information.
      `.trim();
            return result;
          },
          description: "Summary of each product/service and revenue share",
        },
      ],
    },
    {
      title: "Differentiation",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Describe how the business' products/services differentiate themselves from competitors and highlight their unique value proposition.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
              Do NOT mention specific product and services, but mention their categories. Ex. instead of mentioning Big Mac, mention Burger instead`.trim()
              : "Describe how the business' products/services differentiate themselves from competitors and highlight their unique value proposition.";
            return result;
          },
          description: "Key differentiators and unique value",
        },
      ],
    },
    {
      title: "Clients",
      content: [
        {
          format: "bullet points",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Describe the type of customers this business serves, including:
        - Industry sectors they belong to
        - Total number of customers per year
        - Customer concentration in terms of revenue per year
        IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
      `.trim()
              : `Describe the type of customers this business serves, including:
        - Industry sectors they belong to
        - Total number of customers per year
        - Customer concentration in terms of revenue per year
      `.trim();
            return result;
          },
          description: "Types of customers and annual revenue breakdown",
        },
      ],
    },
    {
      title: "Customer Concentration",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Identify the company's top 10 customers and their concentration in terms of revenue per year. The table should include:
        - Customer Name
        - Percentage of Total Sales
      `.trim(),
          description: "List of top customers and their sales share",
        },
      ],
    },
  ],
  ["Operations"]: [
    {
      title: "Key Personnel",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction: (redaction: boolean): string => {
            const result =
              `Identify the key personnel in the business and their roles. The table should include:
        ${redaction ? "- - Key Personnel Name: Do NOT use the actual name of the key personnels. Use 'Employee 1', 'Employee 2' etc instead for confidentiality reasons" : "- Key Personnel Name"}
        - Department
        - Whether they will stay post-sale (Yes/No)
      `.trim();
            return result;
          },
          description: "Overview of main staff and their responsibilities",
        },
      ],
    },
    {
      title: "Key Performance Indicators",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean) => {
            const result = redaction
              ? `Describe the business' operation goals and key performance indicators.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.`.trim()
              : "Describe the business' operation goals and key performance indicators.";
            return result;
          },
          description: "Goals & key performance indicators",
        },
      ],
    },
    {
      title: "Vendors",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Mention all the vendors that the business relies on and specify the duration of their contracts with the business.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.`.trim()
              : "Mention all the vendors that the business relies on and specify the duration of their contracts with the business.";
            return result;
          },
          description: "List of suppliers and contract details",
        },
      ],
    },
  ],
  ["Sales and Marketing"]: [
    {
      title: "Sales Channel",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Mention the current sales process or strategy.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
              `.trim()
              : "Mention the current sales process or strategy.";
            return result;
          },
          description: "Outline of how sales are conducted",
        },
      ],
    },
    {
      title: "Marketing Strategies",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Describe the different marketing channels used, such as digital (PPC, SEO) and offline (trade shows, partnerships).
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
            `.trim()
              : "Describe the different marketing channels used, such as digital (PPC, SEO) and offline (trade shows, partnerships).";
            return result;
          },
          description: "Overview of marketing methods",
        },
      ],
    },
    {
      title: "Revenue Breakdown",
      content: [
        {
          format: "pie chart",
          formatOptions: ["paragraphs", "bullet points", "table", "pie chart"],
          instruction: "Show the revenue breakdown by sales channel.",
          description: "Percentage distribution of sales revenue",
        },
      ],
    },
  ],
  ["Financial Overview"]: [
    {
      title: "Historical Income Statement Summary",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Present a historical income statement summary for ${getPastNYearsString(3)} with one column per year and one row for each of:
      - Revenue
      - Cost of Goods Sold (COGS) 
      - Gross Profit
      - Operating Expenses
      - Net Income
      - Add Backs
      - Seller Discretionary Earnings (SDE) / Adjusted EBITDA
    `.trim(),
          description: "Income trends and profitability over multiple years",
          documentTypeReference: {
            type: DocumentType.INCOME_STATEMENT,
            yearsInConsideration: getPastNYears(3),
          },
        },
      ],
    },
    {
      title: "Historical Balance Sheet Summary",
      content: [
        {
          format: "table",
          formatOptions: ["paragraphs", "bullet points", "table"],
          instruction:
            `Present a historical balance sheet summary for ${getPastNYearsString(3)} with one column per year and one row for each of:
      - Assets:
        - Current Assets
        - Fixed Assets
      - Total Assets
      - Liabilities and Equity:
          - Total Current Liabilities
          - Total Long-Term Liabilities
        - Total Liabilities
        - Total Equity
      - Total Liabilities and Equity
    `.trim(),
          description:
            "Snapshot of assets, liabilities, and equity over three years",
          documentTypeReference: {
            type: DocumentType.BALANCE_SHEET,
            yearsInConsideration: getPastNYears(3),
          },
        },
      ],
    },
  ],
  ["Market Overview"]: [
    {
      title: "Industry Trends",
      content: [
        {
          format: "paragraphs",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Elaborate on the current industry landscape in terms of total size. Describe the key challenges and opportunities within the industry.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
              `.trim()
              : "Elaborate on the current industry landscape in terms of total size. Describe the key challenges and opportunities within the industry.";
            return result;
          },
          description: "Major industry developments and challenges",
        },
      ],
    },
    {
      title: "Market Size",
      content: [
        {
          format: "bar chart",
          formatOptions: ["paragraphs", "bullet points", "table", "bar chart"],
          instruction:
            "Show the market growth over the last 5 years and the projected future growth.",
          description: "Historic and projected market growth figures",
        },
      ],
    },
    {
      title: "Competitive Landscape",
      content: [
        {
          format: "bullet points",
          formatOptions: ["paragraphs", "bullet points"],
          instruction: (redaction: boolean): string => {
            const result = redaction
              ? `Elaborate on some major competitors of the business and the company’s competitive advantages, including how it differentiates itself from the competition.
              IMPORTANT:Do NOT mention the business name or specific employee names in writing. Use 'The business' and 'Executives' etc instead for confidential reasons.
              `.trim()
              : "Elaborate on some major competitors of the business and the company’s competitive advantages, including how it differentiates itself from the competition.";
            return result;
          },
          description: "Key competitors and business advantages",
        },
      ],
    },
  ],
};

export enum OUTLINE_KEY {
  DAN = "DAN",
  DEFAULT = "DEFAULT",
}

const OUTLINES: Record<
  OUTLINE_KEY,
  Record<string, SubsectionTemplateConfig>
> = {
  [OUTLINE_KEY.DAN]: DAN_OUTLINE,
  [OUTLINE_KEY.DEFAULT]: DEFAULT_OUTLINE,
};

export function getDefaultOutline(
  redaction: boolean,
  outlineKey: OUTLINE_KEY,
  outlineRecords = OUTLINES,
): Record<string, FixedSubsectionTemplateConfig> {
  const outline = outlineRecords[outlineKey];
  if (outline == null) {
    throw new Error("The outline key is not valid");
  }
  const updatedOutline: Record<string, ProcessedSubsectionTemplateConfig> =
    {} as Record<string, ProcessedSubsectionTemplateConfig>;

  for (const sectionKey of Object.keys(outline)) {
    if (outline[sectionKey] == null) {
      continue;
    }
    updatedOutline[sectionKey] = outline[sectionKey].map((section) => ({
      title: section.title,
      content: section.content.map((contentConfig) => {
        const instruction =
          typeof contentConfig.instruction === "function"
            ? contentConfig.instruction(redaction)
            : contentConfig.instruction;
        return {
          ...contentConfig,
          instruction,
        };
      }),
    }));
  }
  return updatedOutline;
}
