export const openBrief = (preset?: string) => {
  window.dispatchEvent(new CustomEvent("brief:open", { detail: preset ?? "" }));
};

export const openSupport = () => {
  window.dispatchEvent(new CustomEvent("support:open"));
};
