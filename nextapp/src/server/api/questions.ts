import { type AICallQuestionType } from "./ai-calls/ai-call-utils";
import {
  getPastNYears,
  OUTLINE_KEY,
  DAN_FINANCIALS_YEARS,
} from "~/lib/types/default-outline";

const dan_questions: AICallQuestionType[] = [
  // Section 1: Executive Summary
  {
    sections: ["Executive Summary"],
    questionKey: "mission-vision-company",
    question: "What is the company's mission and vision?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "growth-prospects-opportunities",
    question: "What are the company's growth prospects and opportunities?",
  },
  {
    sections: ["Executive Summary", "Business Overview"],
    questionKey: "business-hours-of-operation",
    question:
      "What are the company's hours of operation for each day of the week?",
  },

  // Section 2: Business Overview
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "business description",
    question: "What type of the company is it?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "business-start-date",
    question: "When did the business begin?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "state-incorporation",
    question: "In which state was the company incorporated?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "type-incorporation",
    question:
      "What type of incorporation does the company have: a) Sole Proprietorship, b) Partnership, c) Limited Partnership, d) LLC, e) S-Corp, f) C-Corp?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "company-NAICS-code",
    question: "What is the company's NAICS code?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "company-industry",
    question: "What is the company's industry?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "registered-trademarks",
    question: "Has the business registered any trademarks?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "registered-patents",
    question: "Has the business registered any patents?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "intangible-assets",
    question:
      "What are the primary intangible assets owned by the company, such as intellectual property, trademarks, copyrights, patents, or goodwill?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "headquarters-locations",
    question: "Where is the company headquartered?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "additional-locations",
    question: "Does the company have any additional locations?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "real-estate-ownership",
    question: "Does the company own the real estate or lease the headquarters?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "real-estate-value",
    question:
      "If the company owns the real estate, how much is the value of the real estate?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "number-of-owners",
    question: "How many owners does the company have?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "percent-ownership",
    question: "What percentage of the business does each owner hold?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "owners-functions",
    question:
      "What function(s) does the owner currently perform that will need to be replaced by the buyer?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "key-executive-leaders",
    question: "Who are the key executive leaders?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "number-of-employees",
    question: "How many employees are employed in the company?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "reason-for-sale",
    question: "What is the reason for sale?",
  },

  // Section 3: Key Highlights
  {
    sections: ["Key Highlights"],
    questionKey: "reason-for-buying",
    question: "Why would a prospective buyer want to buy this business?",
  },

  // Section 4: Products and Services
  {
    sections: ["Products and Services"],
    questionKey: "products",
    question: "What are the company's products?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "product-categories",
    question: "What are the product categories? ",
  },
  {
    sections: ["Products and Services"],
    questionKey: "services",
    question: "What are the company's services?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "service-categories",
    question: "What are the service categories?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "product-service-categories-revenue-breakdown",
    question:
      "What percent of 2024 revenue comes from each of the company's product/service categories?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "product-service-revenue-breakdown",
    question:
      "What percent of 2024 revenue comes from each of the company's products/services?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "features-benefits-differentiators-products",
    question:
      "What are the key features, benefits, and differentiators of the company's products?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "features-benefits-differentiators-services",
    question:
      "What are the key features, benefits, and differentiators of the company's services?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customers-overview",
    question: "Who are the company's top 10 customers?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "total-customers",
    question: "How many customers did the company serve in total last year?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customer-sectors",
    question: "What sectors are the customers in?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customer-concentration-revenue",
    question:
      "What is the level of revenue concentration among the top 10 customers?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customer-concentration-revenue-percentages",
    question:
      "What percentage of the company's total revenue is generated by each of the top 10 customers?",
  },

  // Section 5: Internal Structure
  {
    sections: ["Internal Structure"],
    questionKey: "business-operations",
    question: "How does the business operate?",
  },
  {
    sections: ["Internal Structure"],
    questionKey: "systems-processes",
    question: "What systems and processes have been put in place?",
  },

  // Section 6: Key Personnel
  {
    sections: ["Key Personnel"],
    questionKey: "key-personnel",
    question: "Who are the key personnel in the company?",
  },
  {
    sections: ["Key Personnel"],
    questionKey: "key-personnel-background",
    question: "What are the key personnel's background and experiences?",
  },
  {
    sections: ["Key Personnel"],
    questionKey: "key-personnel-responsibilities",
    question: "What are the key personnel's responsibilities in the company?",
  },

  // Section 7: Market Overview
  {
    sections: ["Market Overview"],
    questionKey: "market-tam",
    question: "What is the Total Addressable Market (TAM)?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "market-sam",
    question: "What is the Serviceable Available Market (SAM)?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "market-som",
    question: "What is the Serviceable Obtainable Market (SOM)?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-landscape-size",
    question: "What is the current industry landscape in terms of total size?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-landscape-growth-rate",
    question: "What is the growth rate of the industry?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "competitors-comparison",
    question: "Who are the primary competitors?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-market-share",
    question: "How does the company compare in terms of market share?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "company-differentiation",
    question: "How does the company differentiate itself from its competitors?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "market-advantages-disadvantages",
    question:
      "What are the company’s advantages and disadvantages in the market?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-challenges-opportunities",
    question:
      "What are the key challenges and opportunities within the industry?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "customer-demand-evolution",
    question: "How has customer demand evolved over time?",
  },

  // Section 8: Financial Summary
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `adjusted-ebitda-${year}`,
    question: `What is the adjusted EBITDA or SDE (Seller Discretionary Earnings) of the business in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `revenue-monthly-${year}`,
    question: `What is the monthly revenue of the business in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `cogs-monthly-${year}`,
    question: `What is the monthly cost of goods sold (COGS) of the business in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `opex-monthly-${year}`,
    question: `What is the monthly operating expense of the business in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `net-income-monthly-${year}`,
    question: `What is the monthly net income of the business in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `cash-flow-${year}`,
    question: `What is the monthly cash flow of the business in ${year}?`,
  })),
  {
    sections: ["Financial Overview", "Executive Summary"],
    questionKey: "growth-projections",
    question: "What are the company's revenue growth projections?",
  },
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `current-assets-${year}`,
    question: `What are the company's current assets in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `fixed-assets-${year}`,
    question: `What are the company's fixed assets in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `liabilities-${year}`,
    question: `What are the company's liabilities in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `net-assets-${year}`,
    question: `What are the company's net assets in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `checking-account-${year}`,
    question: `What are the company's checking account balance in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `account-receivables-${year}`,
    question: `What are the company's account receivables in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `account-payables-${year}`,
    question: `What are the company's account payables in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Overview"],
    questionKey: `shareholder-distributions-${year}`,
    question: `What are the company's shareholder distributions in ${year}?`,
  })),

  // Section 9: Financial Trends
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Trends"],
    questionKey: `revenue-${year}`,
    question: `What is the revenue of the business in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Trends"],
    questionKey: `EBITDA-${year}`,
    question: `What is the EBITDA of the business in ${year}?`,
  })),
  ...getPastNYears(DAN_FINANCIALS_YEARS).map((year) => ({
    sections: ["Financial Trends"],
    questionKey: `SDE-${year}`,
    question: `What is the SDE of the business in ${year}?`,
  })),
];

const questions: AICallQuestionType[] = [
  // Section 1: Executive Summary
  {
    sections: ["Executive Summary"],
    questionKey: "key-highlights-company",
    question: "What are the key highlights of the company?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "mission-vision-company",
    question: "What is the company's mission and vision?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "last-year-revenue",
    question: "What is the company's revenue in 2024?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "2nd-last-year-revenue",
    question: "What is the company's revenue in 2023?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "3nd-last-year-revenue",
    question: "What is the company's revenue in 2022?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "last-year-adjusted-ebitda",
    question:
      "What is the adjusted EBITDA or SDE (Seller Discretionary Earnings) in 2024?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "2nd-last-year-adjusted-ebitda",
    question:
      "What is the adjusted EBITDA or SDE (Seller Discretionary Earnings) in 2023?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "3rd-last-year-adjusted-ebitda",
    question:
      "What is the adjusted EBITDA or SDE (Seller Discretionary Earnings) in 2022?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "last-year-net-income",
    question: "What is the company's net income 2024?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "2nd-last-year-net-income",
    question: "What is the company's net income 2023?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "3rd-last-year-net-income",
    question: "What is the company's net income 2022?",
  },
  {
    sections: ["Executive Summary"],
    questionKey: "growth-prospects-opportunities",
    question: "What are the company's growth prospects and opportunities?",
  },
  {
    sections: ["Executive Summary", "Business Overview"],
    questionKey: "business-hours-of-operation",
    question:
      "What are the company's hours of operation for each day of the week?",
  },
  {
    sections: ["Executive Summary", "Business Overview"],
    questionKey: "business-website-url",
    question: "What is the website URL of the business?",
    uncachedEvaluator: "business-website",
  },

  // Section 2: Business Overview
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "legal-name-company",
    question: "What is the legal name of the company?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "alternate-name-company",
    question: "Does the company operate under any alternate names, i.e., DBA?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "business-start-date",
    question: "When did the business begin?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "state-incorporation",
    question: "In which state was the company incorporated?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "type-incorporation",
    question:
      "What type of incorporation does the company have: a) Sole Proprietorship, b) Partnership, c) Limited Partnership, d) LLC, e) S-Corp, f) C-Corp?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "company-NAICS-code",
    question: "What is the company's NAICS code?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "company-industry",
    question: "What is the company's industry?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "company-name-change",
    question:
      "Has the company changed its name? If so, please explain the change.",
  },
  {
    sections: ["Business Overview"],
    questionKey: "registered-trademarks",
    question: "Has the business registered any trademarks?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "registered-patents",
    question: "Has the business registered any patents?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "intangible-assets",
    question:
      "What are the primary intangible assets owned by the company, such as intellectual property, trademarks, copyrights, patents, or goodwill?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "headquarters-locations",
    question: "Where is the company headquartered?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "additional-locations",
    question: "Does the company have any additional locations?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "real-estate-ownership",
    question: "Does the company own the real estate or lease the headquarters?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "real-estate-value",
    question:
      "If the company owns the real estate, how much is the value of the real estate?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "number-of-owners",
    question: "How many owners does the company have?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "percent-ownership",
    question: "What percentage of the business does each owner hold?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "owners-functions",
    question:
      "What function(s) does the owner currently perform that will need to be replaced by the buyer?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "key-executive-leaders",
    question: "Who are the key executive leaders?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "number-of-employees",
    question: "How many employees are employed in the company?",
  },
  {
    sections: ["Business Overview", "Executive Summary"],
    questionKey: "reason-for-sale",
    question: "What is the reason for sale?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "seller-transition",
    question: "What is the duration of the seller's transition period?",
  },
  {
    sections: ["Business Overview"],
    questionKey: "reason-for-buying",
    question: "Why would a prospective buyer want to buy this business?",
  },

  // Section 3: Products and Services
  {
    sections: ["Products and Services"],
    questionKey: "products",
    question: "What are the company's products?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "product-categories",
    question: "What are the product categories? ",
  },
  {
    sections: ["Products and Services"],
    questionKey: "services",
    question: "What are the company's services?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "service-categories",
    question: "What are the service categories?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "product-service-categories-revenue-breakdown",
    question:
      "What percent of 2024 revenue comes from each of the company's product/service categories?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "product-service-revenue-breakdown",
    question:
      "What percent of 2024 revenue comes from each of the company's products/services?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "features-benefits-differentiators-products",
    question:
      "What are the key features, benefits, and differentiators of the company's products?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "features-benefits-differentiators-services",
    question:
      "What are the key features, benefits, and differentiators of the company's services?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customers-overview",
    question: "Who are the company's top 10 customers?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "total-customers",
    question: "How many customers did the company serve in total last year?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customer-sectors",
    question: "What sectors are the customers in?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customer-concentration-revenue",
    question:
      "What is the level of revenue concentration among the top 10 customers?",
  },
  {
    sections: ["Products and Services"],
    questionKey: "customer-concentration-revenue-percentages",
    question:
      "What percentage of the company's total revenue is generated by each of the top 10 customers?",
  },

  // Section 4: Operations
  {
    sections: ["Operations"],
    questionKey: "key-personnel",
    question: "Who are the key personnel in the company?",
  },
  {
    sections: ["Operations"],
    questionKey: "personnel-roles-backgrounds",
    question: "What are their roles, backgrounds, and expertise?",
  },
  {
    sections: ["Operations"],
    questionKey: "post-sale-staying",
    question: "Will they be staying post-sale?",
  },
  {
    sections: ["Operations"],
    questionKey: "number-of-employees-2",
    question: "How many employees are employed in the company?",
  },
  {
    sections: ["Operations"],
    questionKey: "core-operational-processes",
    question: "What are the company’s core operational processes?",
  },
  {
    sections: ["Operations"],
    questionKey: "vendors",
    question: "What vendors do they use to conduct the business?",
  },
  {
    sections: ["Operations"],
    questionKey: "operational-kpis",
    question:
      "What are the key operational KPIs (key performance indicators) and benchmarks?",
  },

  // Section 5: Sales and Marketing
  {
    sections: ["Sales and Marketing"],
    questionKey: "sales-strategy",
    question: "What is the current sales process or strategy?",
  },
  {
    sections: ["Sales and Marketing"],
    questionKey: "marketing-channels",
    question:
      "What marketing channels are used (e.g., digital, offline, partnerships)?",
  },
  {
    sections: ["Sales and Marketing"],
    questionKey: "cac",
    question: "What is the customer acquisition cost (CAC)?",
  },
  {
    sections: ["Sales and Marketing"],
    questionKey: "ltv",
    question: "What is the lifetime value (LTV) of a customer?",
  },
  {
    sections: ["Sales and Marketing"],
    questionKey: "customer-retention-loyalty",
    question: "How does the company retain customers and encourage loyalty?",
  },
  {
    sections: ["Sales and Marketing"],
    questionKey: "brand-partnerships",
    question: "Are there notable brand partnerships or endorsements?",
  },
  {
    sections: ["Sales and Marketing"],
    questionKey: "revenue-by-channel",
    question: "How much revenue comes from each marketing channel in 2024?",
  },

  // Section 6: Financial Information
  {
    sections: ["Financial Overview"],
    questionKey: "adjusted-ebitda-22",
    question:
      "What is the adjusted EBITDA or SDE (Seller Discretionary Earnings) of the business in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "adjusted-ebitda-23",
    question:
      "What is the adjusted EBITDA or SDE (Seller Discretionary Earnings) of the business in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "adjusted-ebitda-24",
    question:
      "What is the adjusted EBITDA or SDE (Seller Discretionary Earnings) of the business in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "revenue-monthly-22",
    question: "What is the monthly revenue of the business in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "revenue-monthly-23",
    question: "What is the monthly revenue of the business in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "revenue-monthly-24",
    question: "What is the monthly revenue of the business in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "cogs-monthly-22",
    question:
      "What is the monthly cost of goods sold (COGS) of the business in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "cogs-monthly-23",
    question:
      "What is the monthly cost of goods sold (COGS) of the business in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "cogs-monthly-24",
    question:
      "What is the monthly cost of goods sold (COGS) of the business in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "opex-monthly-22",
    question: "What is the monthly operating expense of the business in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "opex-monthly-23",
    question: "What is the monthly operating expense of the business in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "opex-monthly-24",
    question: "What is the monthly operating expense of the business in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "net-income-monthly-22",
    question: "What is the monthly net income of the business in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "net-income-monthly-23",
    question: "What is the monthly net income of the business in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "net-income-monthly-24",
    question: "What is the monthly net income of the business in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "cash-flow-22",
    question: "What is the monthly cash flow of the business in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "cash-flow-23",
    question: "What is the monthly cash flow of the business in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "cash-flow-24",
    question: "What is the monthly cash flow of the business in 2024?",
  },
  {
    sections: ["Financial Overview", "Executive Summary"],
    questionKey: "growth-projections",
    question: "What are the company's revenue growth projections?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "current-assets-22",
    question: "What are the company's current assets in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "current-assets-23",
    question: "What are the company's current assets in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "current-assets-24",
    question: "What are the company's current assets in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "fixed-assets-22",
    question: "What are the company’s fixed assets in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "fixed-assets-23",
    question: "What are the company’s fixed assets in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "fixed-assets-24",
    question: "What are the company’s fixed assets in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "liabilities-2022",
    question: "What are the company’s liabilities in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "liabilities-2023",
    question: "What are the company’s liabilities in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "liabilities-2024",
    question: "What are the company’s liabilities in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "net-assets-2022",
    question: "What are the company’s net assets in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "net-assets-2023",
    question: "What are the company’s net assets in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "net-assets-2024",
    question: "What are the company’s net assets in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "checking-account-2022",
    question: "What are the company's checking account balance in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "checking-account-2023",
    question: "What are the company's checking account balance in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "checking-account-2024",
    question: "What are the company's checking account balance in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "account-receivables-2022",
    question: "What are the company's account receivables in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "account-receivables-2023",
    question: "What are the company's account receivables in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "account-receivables-2024",
    question: "What are the company's account receivables in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "account-payables-2022",
    question: "What are the company's account payables in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "account-payables-2023",
    question: "What are the company's account payables in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "account-payables-2024",
    question: "What are the company's account payables in 2024?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "shareholder-distributions-2022",
    question: "What are the shareholder distributions in 2022?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "shareholder-distributions-2023",
    question: "What are the shareholder distributions in 2023?",
  },
  {
    sections: ["Financial Overview"],
    questionKey: "shareholder-distributions-2024",
    question: "What are the shareholder distributions in 2024?",
  },

  // Section 7: Market Overview
  {
    sections: ["Market Overview"],
    questionKey: "market-tam",
    question: "What is the Total Addressable Market (TAM)?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "market-sam",
    question: "What is the Serviceable Available Market (SAM)?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "market-som",
    question: "What is the Serviceable Obtainable Market (SOM)?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-landscape-size",
    question: "What is the current industry landscape in terms of total size?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-landscape-growth-rate",
    question: "What is the growth rate of the industry?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "competitors-comparison",
    question: "Who are the primary competitors?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-market-share",
    question: "How does the company compare in terms of market share?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "company-differentiation",
    question: "How does the company differentiate itself from its competitors?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "market-advantages-disadvantages",
    question:
      "What are the company’s advantages and disadvantages in the market?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "industry-challenges-opportunities",
    question:
      "What are the key challenges and opportunities within the industry?",
  },
  {
    sections: ["Market Overview"],
    questionKey: "customer-demand-evolution",
    question: "How has customer demand evolved over time?",
  },
];

export default function getQuestions(outlineKey: OUTLINE_KEY) {
  if (outlineKey === OUTLINE_KEY.DAN) {
    return dan_questions;
  } else {
    return questions;
  }
}
