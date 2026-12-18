"use client";

import { ChevronDown } from "lucide-react";
import * as React from "react";
import {
  JUDGING_CRITERIA,
  MAJOR_AWARDS,
  SUBMISSIONS_CLOSED_NOTICE,
  SUBMISSIONS_OPEN,
  TRACK_LIST,
} from "@/app/constants/awards";
import { CoverBackdrop } from "../theme";

type FAQ = {
  question: string;
  answer: {
    main?: string;
    sub?: string[];
  }[];
};

const faqs: FAQ[] = [
  {
    question: "What is the Green Guardian Awards?",
    answer: [
      {
        main: "The Green Guardian Awards is the Daily Guardian's biggest annual gathering of sustainability and environmental stewards in Western Visayas. It is an environmental stewardship program that celebrates Local Government Units (LGUs), businesses, individuals, and youth organizations driving climate resilience and sustainability across the region.",
      },
    ],
  },
  {
    question: "Who can join the awards?",
    answer: [
      {
        main: SUBMISSIONS_OPEN
          ? "Nominations are open in five tracks:"
          : `${SUBMISSIONS_CLOSED_NOTICE}. There will be five tracks:`,
        sub: TRACK_LIST.map((track) => `${track.title}: ${track.nominees}`),
      },
    ],
  },
  {
    question: "Can one LGU or business submit multiple entries?",
    answer: [
      {
        sub: [
          "Each LGU or business may submit only one (1) project per award category.",
          "A project cannot be entered in multiple categories.",
        ],
      },
    ],
  },
  {
    question: "Can we submit a project that has already won another award?",
    answer: [
      {
        main: "For LGUs, no: entries must not have received recognition from any regional, national, or international award-giving body.",
      },
      {
        main: "For MSMEs and large corporations, entries must not have received an international award. Regional and national awards are allowed.",
      },
    ],
  },
  {
    question: "Are MSMEs and large corporations judged separately?",
    answer: [
      {
        main: "Yes. They compete for the same three awards, but each group is judged on its own, with one winner per award in each group.",
      },
    ],
  },
  {
    question: "What are the Major Awards?",
    answer: [
      {
        sub: MAJOR_AWARDS.map((award) => `${award.title}: ${award.description}`),
      },
    ],
  },
  {
    question: "Who will evaluate the entries?",
    answer: [
      {
        main: "Entries will be reviewed by a panel of experts composed of representatives from:",
        sub: [
          "Relevant National Government Agencies",
          "Academic institutions",
          "Civil society organizations",
          "Technical specialists in relevant fields",
        ],
      },
    ],
  },
  {
    question: "What are the evaluation criteria for the Green Guardian Awards?",
    answer: [
      {
        main: "Entries will be evaluated based on the following:",
        sub: JUDGING_CRITERIA.map((c) => `${c.name} – ${c.weight}%`),
      },
    ],
  },
];

function FAQAnswer({ answer }: { answer: FAQ["answer"] }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-white/90">
      {answer.map((block, i) => (
        <div key={i} className="space-y-2 mb-3">
          {block.main ? <p>{block.main}</p> : null}
          {block.sub?.length ? (
            <ul className="list-disc pl-5 space-y-1">
              {block.sub.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function FAQItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="rounded-2xl border border-gold/45 bg-forest/60">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-4 lg:px-5 p-3 lg:py-4 text-left cursor-pointer"
      >
        <span className="font-semibold text-white">{faq.question}</span>

        <ChevronDown size={20} className={`shrink-0 text-gold-light transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <div
        className={[
          "grid transition-[grid-template-rows] duration-200 ease-out",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        ].join(" ")}
      >
        <div className="overflow-hidden px-5">
          {isOpen ? <FAQAnswer answer={faq.answer} /> : null}
        </div>
      </div>
    </div>
  );
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);

  return (
    <section id="top" className="flex relative min-h-screen overflow-hidden lg:pb-10 lg:pt-32 py-20">
      <CoverBackdrop />

      <div className="lg:grid lg:grid-cols-[1fr_3fr] items-center relative mx-auto w-full lg:px-20 px-4 lg:gap-10">
        <h2 className="font-alviona lg:text-5xl text-4xl lg:text-start text-center text-cream lg:-mt-32 lg:mb-8 mb-10">
          Frequently Asked Questions
        </h2>

        <div className="rounded-2xl h-full w-full">
          <div className="space-y-3 overflow-auto h-full">
            {faqs.map((faq, idx) => (
              <FAQItem
                key={faq.question}
                faq={faq}
                isOpen={openIndex === idx}
                onToggle={() =>
                  setOpenIndex((prev) => (prev === idx ? null : idx))
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
