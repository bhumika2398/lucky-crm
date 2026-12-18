// Business details and page text. Services, packages and prices are in catalog.js.
export const site = {
  name: "Oneclickbylucky",
  contacts: "Dushanth & Bhavya",
  phones: ["9620115303", "8217228703"],
  whatsapps: ["8217228703", "9620115303"], // the first one receives every enquiry
  email: "oneclickbyluckycharm@gmail.com",
  location: "Kothanur, Bengaluru",
  serviceArea: "Kothanur and nearby. Ask us about your location.",
  mapQuery: "Kothanur, Bengaluru", // put the full street address here for an exact pin
  hours: "", // for example "Mon to Sun, 10 AM to 8 PM"; hidden while empty
  socials: [], // for example [["Instagram", "https://instagram.com/yourpage"]]
};

export const pretty = (n) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
export const wa = (msg = `Hi ${site.name}! I'd like to plan an event.`, num = site.whatsapps[0]) =>
  `https://wa.me/91${num}?text=${encodeURIComponent(msg)}`;

export const nav = [
  ["Home", "/"], ["Services", "/services"], ["About Us", "/about"],
  ["Packages", "/packages"], ["Gallery", "/gallery"], ["Contact", "/contact"],
];

export const eventTypes = ["Wedding & Pre-Wedding", "Birthday", "Family / Traditional Ceremony", "Corporate / School", "Festival", "Other"];

// Only add real feedback, with the customer's permission.
// { name: "", eventType: "", rating: 5, text: "", image: "" }
export const testimonials = [];

export const faqs = [
  ["How do I book an event or service?", "Add what you need to your cart and send it to us on WhatsApp, or call us. We check your date and reply with a quote."],
  ["Can I customise a package?", "Yes. Tell us your theme, guest count and budget in the notes, and we adjust the package in your quote."],
  ["Which locations do you serve?", "We are based in Kothanur. Share your venue and we will confirm whether we can cover it."],
  ["Can I book multiple services in one order?", "Yes. Add as many services, packages and add-ons to your cart as you need."],
  ["How do I pay?", "Send us your enquiry first. We confirm the price and how to pay before anything is charged."],
  ["Is an advance payment available?", "Ask us when you receive your quote. Advance terms are confirmed for each booking."],
  ["Can I cancel or reschedule?", "Ask for the cancellation and rescheduling terms before you confirm your booking."],
  ["When is my booking considered confirmed?", "Only after we confirm your date, price and requirements with you. A cart or WhatsApp message is an enquiry, not a booking."],
];

// Draft policy text. Have the business review it, then fill in the missing terms.
export const policies = {
  terms: {
    title: "Terms",
    text: [
      "Information on this website describes the services Oneclickbylucky offers. Photos marked as samples are for ideas only.",
      "Adding items to a cart or sending a WhatsApp message is an enquiry. A booking is confirmed only after we confirm your date, price and requirements.",
      "Full booking terms are being finalised. Ask us for them before you confirm.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    text: [
      "Your cart is saved in your own browser so it is still there when you return. You can empty it at any time.",
      "Details you type into the enquiry, date-check or checkout forms are saved in our booking system so we can reply, plan your event and take payments. They are also placed into a WhatsApp message that you choose whether to send. We do not sell your details.",
      "The contact page shows a Google map, and WhatsApp links open WhatsApp. Those services have their own privacy policies.",
    ],
  },
  refund: {
    title: "Refund & Cancellation",
    text: [
      "Refund, cancellation and rescheduling terms are being finalised.",
      "Online payment is not offered until these terms are published. Ask us for the terms before you confirm a booking.",
    ],
  },
};
