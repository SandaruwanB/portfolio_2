export type ProductDocType = "privacy" | "terms" | "guide";

export const VALID_PRODUCT_DOCS: ProductDocType[] = ["privacy", "terms", "guide"];

export function isValidProductDocType(value: string): value is ProductDocType {
  return VALID_PRODUCT_DOCS.includes(value as ProductDocType);
}

export const PRODUCT_DOC_META: Record<
  ProductDocType,
  {
    title: string;
    field: "privacyPolicy" | "termsAndConditions" | "userGuide";
    subtitle: string;
  }
> = {
  guide: {
    title: "User Guide",
    field: "userGuide",
    subtitle: "Setup instructions, usage guidelines, and documentation.",
  },
  privacy: {
    title: "Privacy Policy",
    field: "privacyPolicy",
    subtitle: "How data is collected, processed, and protected.",
  },
  terms: {
    title: "Terms & Conditions",
    field: "termsAndConditions",
    subtitle: "Terms of service, licensing, and usage conditions.",
  },
};
