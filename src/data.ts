export const SITE_URL = "https://mahar-abubakar.vercel.app";
export const HANDLE = "@funnyvelog607";
export const WHATSAPP_DISPLAY = "+92 324 1082964";
export const WHATSAPP_URL = "https://wa.me/923241082964";
export function buildWhatsAppMessage(input: {
  name: string;
  city: string;
  purpose: string;
  message: string;
}): string {
  return [
    "Assalamualaikum Mahar Squad!",
    "",
    `Name: ${input.name.trim()}`,
    `City: ${input.city.trim()}`,
    input.purpose.trim() ? `Purpose: ${input.purpose.trim()}` : "",
    `Message: ${input.message.trim()}`,
  ].filter(Boolean).join("\n");
}

export const SOCIALS = {
  tiktok: "https://www.tiktok.com/@funnyvelog607",
};

/**
 * Clean, maintainable creator configuration for the Mahar Squad.
 * Adding a new squad member here automatically updates the Squad grid,
 * creator video filter, and profile links.
 * Never invent TikTok handles, URLs, or metrics.
 */
export type Member = {
  slug: string;
  profileSlug: string;
  name: string;
  role: string;
  handle?: string;
  tiktokUrl?: string;
  photo: string;
  quote: string;
  skills: string[];
  accent: "ice" | "tik" | "volt" | "grape" | "mint";
  icon: "crown" | "laugh" | "flame" | "camera" | "users";
  grad: string;
  leader?: boolean;
  bio: string;
  tools: string[];
  day: string;
};

export const SQUAD: Member[] = [
  {
    slug: "abubakar",
    profileSlug: "mahar-abubakar",
    name: "Mahar Abubakar",
    role: "Captain · Face & Ideas",
    handle: "@funnyvelog607",
    tiktokUrl: "https://www.tiktok.com/@funnyvelog607",
    photo: "/images/abubakar-hero.jpg",
    quote: "Camera on, tension off — kahani apni, andaaz apna.",
    skills: ["Comedy", "Storytelling", "Direction"],
    accent: "tik",
    icon: "crown",
    grad: "from-[#d4af5a] to-[#b8862d]",
    leader: true,
    bio: "Channel ka chehra aur dimagh — idea se le kar final cut tak har scene ki direction. Gali ki kahaniyan, duniya ke liye. Captain hone ka matlab: sab se pehle shoot pe, sab se baad mein so.",
    tools: ["Ideas", "Direction", "Acting"],
    day: "Itwar",
  },
  {
    slug: "umair",
    profileSlug: "raja-umair",
    name: "Raja Umair",
    role: "Camera & Cuts",
    handle: "@umair70320",
    tiktokUrl: "https://www.tiktok.com/@umair70320",
    photo: "https://res.cloudinary.com/npzvhozm/image/upload/v1795962035/mahar-abubakar/squad/umair.jpg",
    quote: "Raat ki shoot ho ya din — frame perfect chahiye.",
    skills: ["Shooting", "Editing", "Transitions"],
    accent: "grape",
    icon: "camera",
    grad: "from-[#8f5bff] to-[#25f4ee]",
    bio: "Raat ki shoots ka specialist — camera, cuts aur transitions. Jo smooth dikhta hai, woh iski mehnat hai. Feed ka har transition aur angle isi ke control mein hota hai.",
    tools: ["Camera", "CapCut", "Lighting"],
    day: "Jummah",
  },
  {
    slug: "ilyas",
    profileSlug: "mahar-ilyas",
    name: "Mahar Ilyas",
    role: "Manager · Brand Deals",
    handle: "@maharilyas44",
    tiktokUrl: "https://www.tiktok.com/@maharilyas44",
    photo: "https://res.cloudinary.com/npzvhozm/image/upload/v1795962023/mahar-abubakar/squad/ilyas.jpg",
    quote: "Deal aisi karo ke sab khush — brand bhi, fans bhi.",
    skills: ["Collabs", "Planning", "Events"],
    accent: "mint",
    icon: "users",
    grad: "from-[#3ddc97] to-[#25f4ee]",
    bio: "Suit wala banda jo baat ko deal banata hai — brands, budgets aur schedules sab iski zimmedari. Squad ka har shoot time pe shuru hota hai, aur har reply 48 hours mein jata hai.",
    tools: ["Deals", "Calendar", "Calls"],
    day: "Peer",
  },
  {
    slug: "abdullah",
    profileSlug: "mahar-abdullah",
    name: "Mahar Abdullah",
    role: "Co-Star · Comedy",
    photo: "https://res.cloudinary.com/npzvhozm/image/upload/v1795962012/mahar-abubakar/squad/abdullah.jpg",
    quote: "Scene chhota ho, hasi bari honi chahiye.",
    skills: ["Skits", "Timing", "Reactions"],
    accent: "volt",
    icon: "laugh",
    grad: "from-[#ffb62e] to-[#fe2c55]",
    bio: "Reaction ka badshah — aik expression se poora scene palat deta hai. Skits ki jaan; script se hat kar jo improv karta hai, wohi aksar best part ban jata hai.",
    tools: ["Improv", "Expressions", "Timing"],
    day: "Peer",
  },
  {
    slug: "mujtaba",
    profileSlug: "raja-mujtaba",
    name: "Raja Mujtaba",
    role: "Trends & Performance",
    handle: "@mujtabahadii416",
    tiktokUrl: "https://www.tiktok.com/@mujtabahadii416",
    photo: "https://res.cloudinary.com/npzvhozm/image/upload/v1795962028/mahar-abubakar/squad/mujtaba.jpg",
    quote: "Naya trend? Pehle apni gali mein try hota hai.",
    skills: ["Hooks", "Lip-sync", "Energy"],
    accent: "ice",
    icon: "flame",
    grad: "from-[#25f4ee] to-[#8f5bff]",
    bio: "Trend ki speed pe chalne wala performer — naya sound aaye, yeh pehle se ready hai. Hooks aur energy iska hathiyar; pehle 3 second mein viewer rokna iski specialty.",
    tools: ["Hook lines", "Lip-sync", "Dance"],
    day: "Budh",
  },
];

export const FAQS = [
  {
    q: "What is Mahar Abubakar's official TikTok ID?",
    a: "Mahar Abubakar's official TikTok ID is @funnyvelog607 (https://www.tiktok.com/@funnyvelog607), where he posts funny videos, desi comedy skits, and Mahar Squad vlogs.",
  },
  {
    q: "Where can I watch Mahar Abubakar's funny TikTok videos?",
    a: "You can watch Mahar Abubakar's latest funny TikTok videos directly on his official website https://mahar-abubakar.vercel.app/ or on his official TikTok profile @funnyvelog607.",
  },
  {
    q: "Who is Mahar Abubakar and what is Mahar Squad?",
    a: "Mahar Abubakar is a Pakistani TikTok star and comedy creator from Punjab, Pakistan. He leads the Mahar Squad alongside Raja Umair (@umair70320), Mahar Ilyas (@maharilyas44), Mahar Abdullah, and Raja Mujtaba (@mujtabahadii416).",
  },
  {
    q: "How can brands collaborate with Mahar Abubakar and Mahar Squad?",
    a: "Brands and event organizers can submit a proposal in the Collaboration section below or message directly on the official business WhatsApp (+92 324 1082964). Mahar Ilyas manages brand partnerships and scheduling.",
  },
];
