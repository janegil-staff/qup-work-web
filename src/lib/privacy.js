// src/lib/privacy.js
// The privacy policy, in Norwegian and English. A draft: have it read through before launch.
// {contact} is filled in from NEXT_PUBLIC_CONTACT_EMAIL.

export const PRIVACY = {
  nb: {
    updated: "Sist oppdatert: desember 2026",
    sections: [
      ["Hvem vi er", ["Qup Work leveres av Qup DA, Oslo. Spørsmål om personvern sendes til {contact}."]],
      [
        "To roller",
        [
          "For opplysningene om bedriftene som bruker Qup Work og deres brukere (navn, e-post, telefon, innlogging, abonnement) er Qup DA behandlingsansvarlig.",
          "For opplysningene bedriftene legger inn om jobbene sine – kunder, adresser, timer, notater, bilder og signaturer – er bedriften behandlingsansvarlig, og Qup DA er databehandler som behandler dem på bedriftens vegne.",
        ],
      ],
      [
        "Hvilke opplysninger",
        [
          "Brukere: navn, e-post, telefon (valgfritt), rolle, språk, passord (lagret som en hash, aldri i klartekst) og push-varslingsnøkkel for telefonen.",
          "Jobbdata: kunders navn og kontaktinformasjon, adresser, beskrivelser, sjekklister, timer, materialer, notater, bilder og kundens signatur, i tillegg til tilbud og fakturaer.",
          "Betaling: kortbetalinger håndteres av Stripe. Vi ser ikke kortnummeret.",
        ],
      ],
      ["Hvorfor", ["For å levere tjenesten: planlegge og utføre jobber, lage rapporter, tilbud og fakturaer, sende e-post og varsler, og ta betalt for abonnementet. Vi selger ikke opplysninger og bruker dem ikke til reklame."]],
      [
        "Hvem som hjelper oss",
        [
          "Vi bruker disse leverandørene for å drive tjenesten: DigitalOcean (servere), MongoDB (database), Cloudinary (bilder), Stripe (betaling og abonnement), Resend (e-post) og Expo (push-varsler). Noen av dem kan behandle opplysninger utenfor EØS; da skjer det med EUs standard personvernbestemmelser eller tilsvarende grunnlag.",
        ],
      ],
      ["Hvor lenge", ["Opplysningene lagres så lenge bedriften har konto. Fakturaer og regnskapsopplysninger må oppbevares i fem år etter bokføringsloven. Når en bedrift avslutter, sletter vi resten innen 90 dager."]],
      [
        "Dine rettigheter",
        [
          "Du kan be om innsyn, retting og sletting, og protestere mot behandling. Gjelder det jobbdata, er det bedriften du jobber for eller handlet med som svarer; vi hjelper dem. Skriv til {contact}.",
          "Du kan klage til Datatilsynet (datatilsynet.no).",
        ],
      ],
      ["Sikkerhet", ["All trafikk er kryptert (HTTPS). Passord lagres som hash, innlogginger utløper, og hver bedrift ser bare sine egne data."]],
    ],
  },
  en: {
    updated: "Last updated: December 2026",
    sections: [
      ["Who we are", ["Qup Work is provided by Qup DA, Oslo, Norway. Questions about privacy go to {contact}."]],
      [
        "Two roles",
        [
          "For the information about the companies using Qup Work and their users (name, email, phone, sign-in, subscription), Qup DA is the controller.",
          "For the information companies enter about their jobs – customers, addresses, hours, notes, photos and signatures – the company is the controller, and Qup DA is a processor acting on its behalf.",
        ],
      ],
      [
        "What we keep",
        [
          "Users: name, email, phone (optional), role, language, password (stored as a hash, never in plain text) and the phone's push notification key.",
          "Job data: customers' names and contact details, addresses, descriptions, checklists, hours, materials, notes, photos and the customer's signature, plus quotes and invoices.",
          "Payments: card payments are handled by Stripe. We never see the card number.",
        ],
      ],
      ["Why", ["To provide the service: plan and do jobs, make reports, quotes and invoices, send emails and notifications, and charge for the subscription. We do not sell information or use it for advertising."]],
      [
        "Who helps us",
        [
          "We use these providers to run the service: DigitalOcean (servers), MongoDB (database), Cloudinary (photos), Stripe (payments and subscriptions), Resend (email) and Expo (push notifications). Some may process information outside the EEA; when they do, it is under the EU standard contractual clauses or an equivalent basis.",
        ],
      ],
      ["How long", ["Information is kept while the company has an account. Invoices and accounting records must be kept for five years under Norwegian bookkeeping law. When a company leaves, we delete the rest within 90 days."]],
      [
        "Your rights",
        [
          "You can ask to see, correct or delete your information, and object to processing. For job data, the company you work for or bought from answers; we help them. Write to {contact}.",
          "You can complain to the Norwegian Data Protection Authority (datatilsynet.no).",
        ],
      ],
      ["Security", ["All traffic is encrypted (HTTPS). Passwords are stored as hashes, sign-ins expire, and each company only sees its own data."]],
    ],
  },
};
