export const HANDLE = "@funnyvelog607";
export const WHATSAPP_DISPLAY = "+92 324 1082964";
export const WHATSAPP_URL = "https://wa.me/923241082964";

export const SOCIALS = {
  tiktok: "https://www.tiktok.com/@funnyvelog607",
};

/* Mahar Squad members and their roles. Portraits are served from the image CDN. */
export type Member = {
  slug: string;
  name: string;
  role: string;
  handle?: string;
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
    name: "Mahar Abubakar",
    role: "Captain · Face & Ideas",
    handle: HANDLE,
    quote: "Camera on, tension off — kahani apni, andaaz apna.",
    skills: ["Comedy", "Storytelling", "Direction"],
    accent: "tik",
    icon: "crown",
    grad: "from-[#fe2c55] to-[#8f5bff]",
    leader: true,
    bio: "Channel ka chehra aur dimagh — idea se le kar final cut tak har scene ki direction. Gali ki kahaniyan, duniya ke liye. Captain hone ka matlab: sab se pehle shoot pe, sab se baad mein so.",
    tools: ["Ideas", "Direction", "Acting"],
    day: "Itwar",
  },
  {
    slug: "umair",
    name: "Raja Umair",
    role: "Camera & Cuts",
    handle: "@umair70320",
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
    name: "Mahar Ilyas",
    role: "Manager · Brand Deals",
    handle: "@maharilyas44",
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
    name: "Mahar Abdullah",
    role: "Co-Star · Comedy",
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
    name: "Raja Mujtaba",
    role: "Trends & Performance",
    handle: "@mujtabahadii416",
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

