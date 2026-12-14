export const implantCampaignDates = Array.from({ length: 9 }, (_, index) => {
  const date = new Date(Date.UTC(2027, 0, 22 + index));
  return {
    value: date.toISOString().slice(0, 10),
    label: new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date),
  };
});
export const implantConcerns = ["One missing tooth", "More than one missing tooth", "Difficulty chewing", "Understanding dental implants", "Costs and treatment timeline", "Other concern"];
export const implantExtractionTimings = ["Less than 6 months ago", "6–12 months ago", "1–5 years ago", "More than 5 years ago", "Not sure / multiple teeth"];
