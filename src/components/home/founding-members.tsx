import Image from "next/image";

type ImageMember = {
  domain: string;
  name: string;
  src: string;
  darkSrc: string;
  lightClassName?: string;
  /** Normalized max-width to balance visual weight across logos */
  maxWidth?: number;
  /** Override container height (px). Defaults to 40 (h-10). */
  height?: number;
};

type TextMember = {
  name: string;
  text: string;
  /** Font size class to balance visual weight with image logos */
  textSize?: string;
};

type Member = ImageMember | TextMember;

function isTextMember(m: Member): m is TextMember {
  return "text" in m;
}

const FOUNDING_MEMBERS: Member[] = [
  {
    name: "Meta",
    domain: "meta.com",
    src: "/assets/founding-members/meta.svg",
    darkSrc: "/assets/founding-members/meta-dark.svg",
    maxWidth: 90,
  },
  {
    name: "Amazon Developer",
    domain: "amazon.com",
    src: "/assets/founding-members/amazon.svg",
    darkSrc: "/assets/founding-members/amazon-dark.svg",
    maxWidth: 89,
  },
  {
    name: "Microsoft",
    domain: "microsoft.com",
    src: "/assets/founding-members/microsoft.svg",
    darkSrc: "/assets/founding-members/microsoft-dark.svg",
    maxWidth: 132,
    height: 58,
  },
  {
    name: "Huawei",
    domain: "huawei.com",
    src: "/assets/founding-members/huawei.svg",
    darkSrc: "/assets/founding-members/huawei-dark.svg",
    maxWidth: 90,
  },
  {
    name: "Software Mansion",
    domain: "swmansion.com",
    src: "/assets/founding-members/software-mansion.svg",
    darkSrc: "/assets/founding-members/software-mansion.svg",
    maxWidth: 120,
  },
  {
    name: "Expo",
    domain: "expo.dev",
    src: "/assets/founding-members/expo.svg",
    darkSrc: "/assets/founding-members/expo-dark.svg",
    maxWidth: 90,
  },
  {
    name: "Callstack",
    domain: "callstack.com",
    src: "/assets/founding-members/callstack.svg",
    darkSrc: "/assets/founding-members/callstack.svg",
    lightClassName: "brightness-0",
    maxWidth: 120,
  },
  {
    name: "Vercel",
    domain: "vercel.com",
    src: "/assets/founding-members/vercel.svg",
    darkSrc: "/assets/founding-members/vercel-dark.svg",
    maxWidth: 90,
  },
];

export function getFoundingMemberLogo(domain: string) {
  return FOUNDING_MEMBERS.find(
    (member): member is ImageMember => !isTextMember(member) && member.domain === domain,
  );
}

export function FoundingMembers({ showAllOnMobile = false }: { showAllOnMobile?: boolean }) {
  return (
    <div className="scroll-mt-32 py-4">
      {!showAllOnMobile && (
        <div className="grid grid-cols-3 items-center gap-6 sm:hidden">
          {[FOUNDING_MEMBERS[0], FOUNDING_MEMBERS[3], FOUNDING_MEMBERS[2]].map(
            (member) => (
              <MemberLogo key={member.name} member={member} compact />
            ),
          )}
        </div>
      )}
      <div
        className={`items-center gap-x-8 gap-y-7 sm:grid sm:grid-cols-4 sm:gap-y-10 ${showAllOnMobile ? "grid grid-cols-2" : "hidden"}`}
      >
        {FOUNDING_MEMBERS.map((member) => (
          <MemberLogo key={member.name} member={member} />
        ))}
      </div>
    </div>
  );
}

function MemberLogo({ member, compact = false }: { member: Member; compact?: boolean }) {
  return (
    <div className="flex min-h-10 items-center justify-center opacity-75 transition hover:opacity-100">
      {isTextMember(member) ? (
        <span
          className={`font-mono font-semibold text-foreground ${
            member.textSize ?? "text-xl"
          }`}
        >
          {member.text}
        </span>
      ) : (
        <div
          className="relative w-full"
          style={{
            maxWidth: compact ? Math.min(member.maxWidth ?? 110, 100) : member.maxWidth ?? 160,
            height: compact ? 36 : member.height ?? 40,
          }}
        >
          <Image
            src={member.src}
            alt={`${member.name} logo`}
            fill
            sizes={compact ? "100px" : "160px"}
            className={`object-contain dark:hidden ${member.lightClassName ?? ""}`}
            unoptimized
          />
          <Image
            src={member.darkSrc}
            alt={`${member.name} logo`}
            fill
            sizes={compact ? "100px" : "160px"}
            className="hidden object-contain dark:block"
            unoptimized
          />
        </div>
      )}
    </div>
  );
}
