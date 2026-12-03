import { z } from "zod";
import { normalizePhone, US_PHONE_REGEX, US_PHONE_MESSAGE } from "./phone";

// Normalize first (digits only, +1 dropped) so "+1 702 555 0134" passes and a
// leading 1 in the area-code slot is rejected.
const phoneField = z.preprocess(normalizePhone, z.string().regex(US_PHONE_REGEX, US_PHONE_MESSAGE));

const optStr = (max: number) => z.string().max(max).trim().optional().or(z.literal(""));

export const ContactSchema = z
  .object({
    company_website: z.string().max(0, "Bot check failed").optional().or(z.literal("")),
    firstName: z.string().min(1, "First name is required").max(50).trim(),
    lastName: z.string().min(1, "Last name is required").max(50).trim(),
    email: z.string().email("A valid email is required").max(255).trim().toLowerCase(),
    phone: phoneField,
    state: optStr(2),
    message: z.string().min(1, "Please tell us how we can help").max(2000).trim(),
    referrer: z.string().max(500).optional().or(z.literal("")),
    pageUrl: z.string().max(500).optional().or(z.literal("")),
  })
  .refine((d) => !d.company_website, { message: "Bot check failed.", path: ["company_website"] });

export type ContactFormData = z.infer<typeof ContactSchema>;

export const STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC",
] as const;

export const ProducerSignupSchema = z.object({
  company_website: z.string().max(0, "Bot check failed").optional().or(z.literal("")),
  // Tracking metadata for the admin notice (goes LAST in that email).
  referrer: z.string().max(500).optional().default(""),
  pageUrl: z.string().max(500).optional().default(""),
  firstName: z.string().min(1, "First name is required").max(50).trim(),
  lastName: z.string().min(1, "Last name is required").max(50).trim(),
  businessName: z.string().min(1, "Business name is required").max(120).trim(),
  email: z.string().email("A valid email is required").max(255).trim().toLowerCase(),
  addressLine1: z.string().min(1, "Street address is required").max(120).trim(),
  addressLine2: optStr(120),
  city: z.string().min(1, "City is required").max(80).trim(),
  state: z.string().min(2, "State is required").max(2),
  postalCode: z
    .string()
    .regex(/^\d{5}$/, "Enter a 5-digit ZIP code")
    .trim(),
  phone: phoneField,
}).refine((d) => !d.company_website, { message: "Bot check failed.", path: ["company_website"] });

export const ClientEnrollSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50).trim(),
  lastName: z.string().min(1, "Last name is required").max(50).trim(),
  email: z.string().email("A valid email is required").max(255).trim().toLowerCase(),
  phone: phoneField,
  state: z.string().min(2, "State is required").max(2),
});
