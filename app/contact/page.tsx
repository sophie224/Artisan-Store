import type { Metadata } from "next";
import { ChevronDown, Clock, Mail, MessageCircle } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { storeInfo } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
};

const faqs = [
  {
    question: "How long does shipping take?",
    answer: `Orders ship within ${storeInfo.shippingTime}. You'll get an email with tracking as soon as your parcel leaves us.`,
  },
  {
    question: "Do you offer free shipping?",
    answer: `Yes - every order over ${formatPrice(storeInfo.freeShippingThreshold)} ships free. Smaller orders are charged a flat rate at checkout.`,
  },
  {
    question: "Can I return an item?",
    answer: `Of course. Send it back unused within ${storeInfo.returnDays} days and we'll refund you in full.`,
  },
  {
    question: "Why does my piece look slightly different from the photo?",
    answer: "Everything we sell is made by hand, so each piece has small variations in color, grain or glaze. That's part of what makes it yours.",
  },
  {
    question: "Do you work with new makers?",
    answer: "We're always looking for new workshops. Email us with a few photos of your work and a little about how you make it.",
  },
];

export default function ContactPage() {
  const contactCards = [
    {
      icon: Mail,
      title: "Email us",
      body: (
        <a href={`mailto:${storeInfo.email}`} className="text-accent hover:text-accent-hover">
          {storeInfo.email}
        </a>
      ),
    },
    { icon: Clock, title: "Opening hours", body: storeInfo.hours },
    { icon: MessageCircle, title: "Response time", body: "We reply within one business day." },
  ];

  return (
    <>
      <section className="bg-ink pt-36 pb-20 text-cream lg:pt-44">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <p className="text-sm uppercase tracking-widest text-accent">Contact</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
            We&apos;d love to hear from you.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream/70">
            Questions about an order, a product or working with us? Get in touch and a real person will
            answer.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <div className="grid gap-6 md:grid-cols-3">
          {contactCards.map((card) => (
            <div key={card.title} className="rounded-lg border border-ink/10 p-8">
              <div className="flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
                <card.icon aria-hidden="true" className="size-6" />
              </div>
              <h2 className="mt-5 font-serif text-xl text-ink">{card.title}</h2>
              <p className="mt-2 text-ink/70">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-ink/10 bg-ink/[0.03] py-24">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="font-serif text-3xl text-ink sm:text-4xl">Frequently asked questions</h2>
          <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
                  {faq.question}
                  <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-ink/50 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 leading-relaxed text-ink/70">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
