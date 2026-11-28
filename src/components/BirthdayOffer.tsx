import { useState, useMemo, useEffect, useRef, type FormEvent } from "react";
import Select from "react-select";
import { useCart } from "@/context/CartContext";
import { INDIA_LOCATIONS } from "@/data/indiaLocations";
import { supabase } from "@/lib/supabase";

const MIN_ITEMS = 3;
const WHATSAPP_NUMBER = "918531934020";

type Stage = "closed" | "greeting" | "form" | "success";

type CustomerDetails = {
  name: string;
  phone: string;
  address: string;
  district: string;
  state: string;
  pincode: string;
  alternateMobile: string;
  dob: string;
};

const initialDetails: CustomerDetails = {
  name: "",
  phone: "",
  address: "",
  district: "",
  state: "",
  pincode: "",
  alternateMobile: "",
  dob: "",
};

const stateOptions = Object.keys(INDIA_LOCATIONS).map((state) => ({ value: state, label: state }));

const selectStyles = {
  control: (base: any, state: any) => ({
    ...base,
    borderRadius: "0.75rem",
    minHeight: "46px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(221, 160, 90, 0.2)" : "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    borderColor: state.isFocused ? "#dda05a" : "#e5e7eb",
    fontSize: "0.875rem",
  }),
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isSelected ? "#DD1F1F" : state.isFocused ? "#faf1e0" : "white",
    color: state.isSelected ? "white" : "#1e1e1e",
    fontSize: "0.875rem",
    cursor: "pointer",
  }),
  menu: (base: any) => ({ ...base, borderRadius: "0.75rem", overflow: "hidden", zIndex: 9999 }),
};

function isSameDayAndMonth(isoDate: string) {
  if (!isoDate) return false;
  const dob = new Date(isoDate + "T00:00:00");
  if (isNaN(dob.getTime())) return false;
  const today = new Date();
  return dob.getDate() === today.getDate() && dob.getMonth() === today.getMonth();
}

export default function BirthdayOffer() {
  const { items, total, clearCart } = useCart();
  const [stage, setStage] = useState<Stage>("closed");
  const [details, setDetails] = useState<CustomerDetails>(initialDetails);
  const [manualLocation, setManualLocation] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const modalRef = useRef<HTMLElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const skipFocusRestore = useRef(false);

  const uniqueCount = items.length;
  const eligible = uniqueCount >= MIN_ITEMS;
  const isBirthdayToday = useMemo(() => isSameDayAndMonth(details.dob), [details.dob]);

  const districtOptions = useMemo(() => {
    if (!details.state || !INDIA_LOCATIONS[details.state]) return [];
    return INDIA_LOCATIONS[details.state].map((d) => ({ value: d, label: d }));
  }, [details.state]);

  function update(field: keyof CustomerDetails, value: string) {
    setDetails((prev) => ({ ...prev, [field]: value }));
  }

  function openOffer() {
    setError(null);
    setStage(eligible ? "form" : "greeting");
  }

  useEffect(() => {
    function handleExternalOpen() { openOffer(); }
    window.addEventListener("open-birthday-offer", handleExternalOpen);
    return () => window.removeEventListener("open-birthday-offer", handleExternalOpen);
  }, [eligible]);

  useEffect(() => {
    if (stage === "closed") {
      if (!skipFocusRestore.current) previousFocus.current?.focus();
      skipFocusRestore.current = false;
      return;
    }
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      modalRef.current?.querySelector<HTMLElement>("button, input, textarea, [tabindex]:not([tabindex='-1'])")?.focus();
    });
    function keepFocusInModal(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setStage("closed");
        return;
      }
      if (event.key !== "Tab" || !modalRef.current) return;
      const controls = Array.from(modalRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"))
        .filter((element) => element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !modalRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !modalRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", keepFocusInModal);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", keepFocusInModal);
      document.body.style.overflow = previousOverflow;
    };
  }, [stage]);

  function goToProducts() {
    skipFocusRestore.current = true;
    setStage("closed");
    const products = document.getElementById("products");
    products?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => products?.focus({ preventScroll: true }), 0);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!eligible) {
      setError(`Please select at least ${MIN_ITEMS} products to claim this offer.`);
      return;
    }
    if (!details.state || !details.district) {
      setError("Please provide both your State and District.");
      return;
    }
    if (!details.dob) {
      setError("Please enter your date of birth.");
      return;
    }
    if (!isBirthdayToday) {
      setError("This offer can only be claimed on your birthday. Please come back on your special day! 🎂");
      return;
    }
    if (!proofFile) {
      setError("Since today is your birthday, please upload a proof of ID so we can verify and process your offer.");
      return;
    }

    setSubmitting(true);
    try {
      let proofUrl: string | null = null;
      const fileExt = proofFile.name.split(".").pop() || "jpg";
      const fileName = `proof-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("birthday-proofs")
        .upload(fileName, proofFile, { upsert: true });

      if (uploadError) {
        setError("Could not upload your proof: " + uploadError.message);
        setSubmitting(false);
        return;
      }
      const { data: urlData } = supabase.storage.from("birthday-proofs").getPublicUrl(fileName);
      proofUrl = urlData.publicUrl;

      const claimItems = items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price }));

      const { error: insertError } = await supabase.from("birthday_claims").insert({
        name: details.name,
        phone: details.phone,
        address: details.address,
        district: details.district,
        state: details.state,
        pincode: details.pincode,
        alternate_mobile: details.alternateMobile || null,
        date_of_birth: details.dob,
        items: claimItems,
        total,
        proof_url: proofUrl,
        status: "pending",
      });

      if (insertError) {
        setError("Could not submit your claim: " + insertError.message);
        setSubmitting(false);
        return;
      }

      // Send order details to WhatsApp — proof image is NOT included here,
      // it is only visible in the admin panel.
      const lines = items
        .map((item, i) => `${i + 1}. ${item.name} \u00d7 ${item.quantity} \u2014 \u20B9${parseInt(item.price) * item.quantity}`)
        .join("\n");

      const message =
        `🎂 *Birthday Offer Claim!*\n\nHello Paprish Foods! I'd like to claim my birthday offer.\n\n${lines}\n\n*Customer Details*\nName: ${details.name}\nPhone: ${details.phone}\nAddress: ${details.address}\nDistrict: ${details.district}\nState: ${details.state}\nPincode: ${details.pincode}\nAlternate Mobile: ${details.alternateMobile || "Not provided"}\nDate of Birth: ${details.dob}\n\n🧾 *Order Total: ₹${total}*\n\nProof of ID has been shared with the admin panel for verification. Please confirm my offer. Thank you!`;

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");

      clearCart();
      setDetails(initialDetails);
      setProofFile(null);
      setStage("success");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  }

  return (
    <>
      {uniqueCount > 0 && (
        <button
          type="button"
          onClick={openOffer}
          aria-label={`Birthday offer: ${Math.min(uniqueCount, MIN_ITEMS)} of ${MIN_ITEMS} products selected`}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-30 flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-white text-crimson-700 shadow-lg shadow-charcoal/15 transition-colors hover:bg-paprish-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 sm:bottom-6 sm:left-6"
        >
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 13v7H4v-7M2 7h20v6H2zM12 7v13" />
            <path d="M12 7H7.5a2.5 2.5 0 1 1 2.36-3.33C10.61 5.25 12 7 12 7ZM12 7h4.5a2.5 2.5 0 1 0-2.36-3.33C13.39 5.25 12 7 12 7Z" />
          </svg>
          <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-crimson-700 px-1 text-[0.65rem] font-bold text-white">{Math.min(uniqueCount, MIN_ITEMS)}/{MIN_ITEMS}</span>
        </button>
      )}

      {/* Greeting popup */}
      {stage === "greeting" && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/55 p-4 backdrop-blur-sm animate-fade-in">
          <div ref={(element) => { modalRef.current = element; }} role="dialog" aria-modal="true" aria-labelledby="birthday-greeting-title" className="relative w-full max-w-[440px] rounded-[1.75rem] border border-paprish-200/70 bg-white px-6 pb-6 pt-8 text-center shadow-[0_24px_80px_rgba(30,30,30,0.2)] sm:px-10 sm:pb-9 sm:pt-10">
            <button
              onClick={() => setStage("closed")}
              aria-label="Close birthday offer"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-charcoal-muted/55 transition-colors hover:bg-cream hover:text-charcoal"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-paprish-50 text-paprish-800">
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 13v7H4v-7M2 7h20v6H2zM12 7v13" />
                <path d="M12 7H7.5a2.5 2.5 0 1 1 2.36-3.33C10.61 5.25 12 7 12 7ZM12 7h4.5a2.5 2.5 0 1 0-2.36-3.33C13.39 5.25 12 7 12 7Z" />
              </svg>
            </div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.17em] text-paprish-700">A little something for your day</p>
            <h2 id="birthday-greeting-title" className="normal-case mt-3 font-serif text-2xl font-semibold leading-tight tracking-tight text-charcoal sm:text-[1.8rem]">Celebrate with a birthday treat</h2>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-charcoal-muted/65">
              Pick at least <span className="font-semibold text-paprish-800">{MIN_ITEMS} products</span> from our range to get started with your special birthday offer.
            </p>

            <div className="mt-7 text-left">
              <div className="mb-2 flex items-center justify-between text-[0.7rem]">
                <span className="font-medium text-charcoal-muted/65">Your selection</span>
                <span className="font-semibold tabular-nums text-charcoal">{Math.min(uniqueCount, MIN_ITEMS)} of {MIN_ITEMS} products</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-paprish-100" aria-label={`${Math.min(uniqueCount, MIN_ITEMS)} of ${MIN_ITEMS} products selected`}>
                <div className="h-full rounded-full bg-paprish-600 transition-[width] duration-300" style={{ width: `${Math.min(uniqueCount / MIN_ITEMS, 1) * 100}%` }} />
              </div>
            </div>

            <button
              onClick={goToProducts}
              className="group mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-paprish-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paprish-700"
            >
              Browse products
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      )}

      {/* Claim form */}
      {stage === "form" && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-charcoal/70 backdrop-blur-sm animate-fade-in">
          <form
            ref={(element) => { modalRef.current = element; }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="birthday-claim-title"
            onSubmit={handleSubmit}
            className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className="px-6 py-5 border-b border-charcoal/5 flex items-center justify-between shrink-0">
              <div>
                <h2 id="birthday-claim-title" className="font-serif text-xl font-bold text-charcoal">🎂 Claim Your Birthday Offer</h2>
                <p className="text-xs text-charcoal-muted/50 mt-0.5">{uniqueCount} products selected</p>
              </div>
              <button
                type="button"
                onClick={() => setStage("closed")}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-charcoal hover:bg-gray-200"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
              <div className="bg-paprish-50/60 rounded-xl p-4 space-y-1.5">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs text-charcoal-muted/80">
                    <span className="truncate mr-2">{item.quantity}x {item.name}</span>
                    <span className="shrink-0 font-medium">₹{parseInt(item.price) * item.quantity}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-bold text-charcoal pt-2 mt-2 border-t border-dashed border-paprish-200">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="birthday-name" className="block text-xs font-semibold text-charcoal mb-1.5">Full Name</label>
                  <input
                    id="birthday-name"
                    autoComplete="name"
                    required
                    type="text"
                    value={details.name}
                    onChange={(e) => update("name", e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20"
                  />
                </div>

                <div>
                  <label htmlFor="birthday-phone" className="block text-xs font-semibold text-charcoal mb-1.5">Phone Number</label>
                  <input
                    id="birthday-phone"
                    autoComplete="tel"
                    required
                    type="tel"
                    inputMode="tel"
                    value={details.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20"
                  />
                </div>

                <div>
                  <label htmlFor="birthday-address" className="block text-xs font-semibold text-charcoal mb-1.5">Detailed Address</label>
                  <textarea
                    id="birthday-address"
                    autoComplete="street-address"
                    required
                    rows={2}
                    value={details.address}
                    onChange={(e) => update("address", e.target.value)}
                    placeholder="Shop Name/House no., Street, Area"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20 resize-none"
                  />
                </div>

                {!manualLocation ? (
                  <div className="grid grid-cols-1 gap-4">
                    <div className="relative z-30">
                      <label htmlFor="birthday-state" className="block text-xs font-semibold text-charcoal mb-1.5">State</label>
                      <Select
                        inputId="birthday-state"
                        options={stateOptions}
                        value={stateOptions.find((o) => o.value === details.state) || null}
                        onChange={(opt) => { update("state", opt ? opt.value : ""); update("district", ""); }}
                        placeholder="Search state..."
                        isSearchable
                        styles={selectStyles}
                      />
                    </div>
                    <div className="relative z-20">
                      <label htmlFor="birthday-district" className="block text-xs font-semibold text-charcoal mb-1.5">District</label>
                      <Select
                        inputId="birthday-district"
                        options={districtOptions}
                        value={districtOptions.find((o) => o.value === details.district) || null}
                        onChange={(opt) => update("district", opt ? opt.value : "")}
                        placeholder={details.state ? "Search district..." : "Select state first"}
                        isSearchable
                        isDisabled={!details.state}
                        styles={selectStyles}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => { setManualLocation(true); update("state", ""); update("district", ""); }}
                      className="text-xs text-crimson-700 font-medium underline underline-offset-2 text-left"
                    >
                      Can't find your state/district code? Enter it manually
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label htmlFor="birthday-manual-state" className="block text-xs font-semibold text-charcoal mb-1.5">State (type manually)</label>
                      <input
                        id="birthday-manual-state"
                        required
                        type="text"
                        value={details.state}
                        onChange={(e) => update("state", e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="birthday-manual-district" className="block text-xs font-semibold text-charcoal mb-1.5">District (type manually)</label>
                      <input
                        id="birthday-manual-district"
                        required
                        type="text"
                        value={details.district}
                        onChange={(e) => update("district", e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setManualLocation(false)}
                      className="text-xs text-crimson-700 font-medium underline underline-offset-2 text-left"
                    >
                      Use the searchable list instead
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="birthday-pincode" className="block text-xs font-semibold text-charcoal mb-1.5">Pincode</label>
                    <input
                      id="birthday-pincode"
                      autoComplete="postal-code"
                      required
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      title="Enter a 6 digit pincode"
                      value={details.pincode}
                      onChange={(e) => update("pincode", e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="birthday-alternate-mobile" className="block text-xs font-semibold text-charcoal mb-1.5">Alternate Mobile</label>
                    <input
                      id="birthday-alternate-mobile"
                      autoComplete="tel"
                      type="tel"
                      inputMode="tel"
                      value={details.alternateMobile}
                      onChange={(e) => update("alternateMobile", e.target.value)}
                      placeholder="(Optional)"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="birthday-dob" className="block text-xs font-semibold text-charcoal mb-1.5">Date of Birth</label>
                  <input
                    id="birthday-dob"
                    required
                    type="date"
                    value={details.dob}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => update("dob", e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm outline-none focus:border-paprish-400 focus:ring-2 focus:ring-paprish-400/20"
                  />
                </div>

                {details.dob && !isBirthdayToday && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3">
                    This offer can only be claimed on your actual birthday. Come back on that day and your selection will be saved in your cart!
                  </div>
                )}

                {isBirthdayToday && (
                  <div>
                    <label htmlFor="birthday-proof" className="block text-xs font-semibold text-charcoal mb-1.5">
                      🎉 It's your birthday today! Upload a proof of ID for verification
                    </label>
                    <input
                      id="birthday-proof"
                      required
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      className="w-full text-xs px-4 py-3 rounded-xl bg-white border border-gray-200 outline-none file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-crimson-700 file:text-white"
                    />
                    <p className="text-[0.65rem] text-charcoal-muted/50 mt-1.5">
                      This proof is shared with our admin team only for verification and is never sent over WhatsApp.
                    </p>
                  </div>
                )}
              </div>

              {error && (
                <div role="alert" aria-live="assertive" className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>
              )}
            </div>

            <div className="shrink-0 border-t border-charcoal/5 px-6 py-5 bg-white">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-12 w-full rounded-xl bg-crimson-700 py-4 font-semibold text-white shadow-lg shadow-crimson-700/20 transition-colors hover:bg-crimson-800 disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
              >
                {submitting ? "Submitting…" : "Claim my birthday offer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Success */}
      {stage === "success" && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-charcoal/70 backdrop-blur-sm animate-fade-in">
          <div ref={(element) => { modalRef.current = element; }} role="dialog" aria-modal="true" aria-labelledby="birthday-success-title" className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl relative text-center">
            <div className="text-5xl mb-4">🎁</div>
            <h2 id="birthday-success-title" className="font-serif text-2xl font-bold text-charcoal mb-2">Offer Claimed!</h2>
            <p className="text-charcoal-muted/70 text-sm leading-relaxed mb-6">
              Happy Birthday once again! Our team has received your order and proof for verification and will
              confirm with you shortly on WhatsApp.
            </p>
            <button
              onClick={() => setStage("closed")}
              className="w-full bg-crimson-700 hover:bg-crimson-800 text-white font-semibold py-4 rounded-xl transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
