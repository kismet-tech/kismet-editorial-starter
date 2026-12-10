"use client";
import {
  GuestCheckoutCardNotReadyError,
  TRAVEL_COVERAGE_BROCHURE_URL,
  state
} from "./chunk-G7GGB6TU.js";
import "./chunk-U67V476Y.js";

// src/guest-checkout/payment-rails/GuestCheckoutProcessorRail.tsx
import { forwardRef as forwardRef4, useImperativeHandle as useImperativeHandle4, useMemo as useMemo3, useRef as useRef4 } from "react";

// ../elements/src/elements/checkout-panel/components/processor-form-theme.ts
var DEFAULT_STRIPE_APPEARANCE = { theme: "stripe", variables: { colorPrimary: "var(--vr-text, #111827)", borderRadius: "6px" } };
function stripeAppearanceFromTheme(theme) {
  if (!theme) return DEFAULT_STRIPE_APPEARANCE;
  return {
    theme: "stripe",
    variables: {
      ...DEFAULT_STRIPE_APPEARANCE.variables,
      ...theme.accentColor ? { colorPrimary: theme.accentColor } : {},
      ...theme.textColor ? { colorText: theme.textColor } : {},
      ...theme.mutedTextColor ? { colorTextSecondary: theme.mutedTextColor, colorTextPlaceholder: theme.mutedTextColor } : {},
      ...theme.backgroundColor ? { colorBackground: theme.backgroundColor } : {},
      ...typeof theme.borderRadiusPx === "number" ? { borderRadius: `${theme.borderRadiusPx}px` } : {},
      ...theme.fontFamily ? { fontFamily: theme.fontFamily } : {}
    },
    ...theme.borderColor ? { rules: { ".Input": { borderColor: theme.borderColor } } } : {}
  };
}
function guestyPayStylesFromTheme(theme) {
  if (!theme) return void 0;
  const styles = {
    ...theme.textColor ? { colorText: theme.textColor } : {},
    ...theme.mutedTextColor ? { colorPlaceholder: theme.mutedTextColor } : {},
    ...theme.borderColor ? { colorBorder: theme.borderColor } : {},
    ...theme.accentColor ? { colorBorderHover: theme.accentColor } : {},
    ...theme.backgroundColor ? { colorBackground: theme.backgroundColor } : {},
    ...typeof theme.borderRadiusPx === "number" ? { borderRadius: `${theme.borderRadiusPx}px` } : {},
    ...theme.fontFamily ? { fontFamily: theme.fontFamily } : {}
  };
  return Object.keys(styles).length > 0 ? styles : void 0;
}

// ../elements/src/elements/checkout-panel/components/GuestyPayCardForm.tsx
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  useImperativeHandle,
  forwardRef,
  useId
} from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var SDK_URL = "https://pay.guesty.com/tokenization/v2/init.js";
function hasGuestPrefillFields(values) {
  return !!values && Object.keys(values).some((key) => key !== "country");
}
var GuestyPayCardForm = forwardRef(
  function GuestyPayCardForm2({ providerId, onValidityChange, styles, initialValues, showErrors }, ref) {
    const reactId = useId();
    const containerId = `guesty-tokenization-${reactId.replace(/:/g, "")}`;
    const sdkRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cardValid, setCardValid] = useState(false);
    const handleStatusChange = useCallback(
      (valid) => {
        setCardValid(valid);
        onValidityChange?.(valid);
      },
      [onValidityChange]
    );
    const prevShowErrorsRef = useRef(false);
    useEffect(() => {
      if (showErrors && !prevShowErrorsRef.current && !loading) {
        sdkRef.current?.validate();
      }
      prevShowErrorsRef.current = !!showErrors;
    }, [showErrors, loading]);
    useImperativeHandle(
      ref,
      () => ({
        submit: (payload) => {
          if (!sdkRef.current) throw new Error("GuestyPay SDK not loaded");
          return sdkRef.current.submit(payload);
        },
        validate: () => {
          sdkRef.current?.validate();
        }
      }),
      []
    );
    const initialValuesRef = useRef(initialValues);
    useEffect(() => {
      initialValuesRef.current = initialValues;
    }, [initialValues]);
    useEffect(() => {
      let destroyed = false;
      async function init() {
        try {
          if (!window.guestyTokenization) {
            await new Promise((resolve, reject) => {
              const existing = document.querySelector(`script[src="${SDK_URL}"]`);
              if (existing) {
                existing.addEventListener("load", () => resolve(), { once: true });
                if (window.guestyTokenization) resolve();
                setTimeout(() => reject(new Error("SDK load timeout")), 1e4);
                return;
              }
              const script = document.createElement("script");
              script.src = SDK_URL;
              script.async = true;
              script.onload = () => resolve();
              script.onerror = () => reject(new Error("Failed to load GuestyPay SDK"));
              document.head.appendChild(script);
            });
          }
          if (destroyed) return;
          const sdk = window.guestyTokenization;
          sdkRef.current = sdk;
          await sdk.render({
            containerId,
            providerId,
            onStatusChange: handleStatusChange,
            styles: {
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSizeMd: "14px",
              borderRadius: "0.375rem",
              inputHeight: "44px",
              inputPadding: "0 12px",
              colorText: "#1f2937",
              colorPlaceholder: "#9ca3af",
              colorBorder: "#d1d5db",
              colorBorderHover: "#9ca3af",
              colorBorderError: "#ef4444",
              colorTextError: "#ef4444",
              colorBackground: "#ffffff",
              colorFormBackground: "transparent",
              ...styles
            },
            lang: "en-US",
            // Default billing country to US (most guests); caller initialValues override.
            initialValues: { country: "US", ...initialValuesRef.current },
            showInitialValuesToggle: hasGuestPrefillFields(initialValuesRef.current),
            initialValuesToggleLabel: "Same as guest",
            showSupportedCards: true,
            showPciCompliantLink: true,
            // Hide "save card" — no guest-account concept here; PMs manage saved
            // cards in Guesty. Pass every plausible key; SDK ignores unknown ones.
            showSaveCardOption: false,
            showSaveCard: false,
            showSavePaymentCheckbox: false,
            showSavePayment: false,
            allowSavePayment: false
          });
          if (!destroyed) setLoading(false);
        } catch (err) {
          if (!destroyed) {
            setError(err instanceof Error ? err.message : "Failed to load payment form");
            setLoading(false);
          }
        }
      }
      init();
      return () => {
        destroyed = true;
        try {
          sdkRef.current?.destroy();
        } catch {
        }
        sdkRef.current = null;
      };
    }, [providerId, handleStatusChange, styles]);
    if (error) {
      return /* @__PURE__ */ jsxs("div", { className: "rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [
        /* @__PURE__ */ jsx("p", { className: "font-medium", children: "Payment form unavailable" }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-red-500", children: error.includes("providerId") ? "Payment processing is not configured for this property." : error })
      ] });
    }
    const containerInvalid = !!showErrors && !cardValid && !loading;
    return /* @__PURE__ */ jsxs("div", { children: [
      loading && /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center py-8", children: [
        /* @__PURE__ */ jsx("div", { className: "animate-spin h-6 w-6 border-2 border-gray-200 border-t-gray-600 rounded-full" }),
        /* @__PURE__ */ jsx("span", { className: "ml-3 text-sm text-gray-500", children: "Loading payment form..." })
      ] }),
      /* @__PURE__ */ jsx(
        "div",
        {
          id: containerId,
          className: containerInvalid ? "rounded-md border border-red-500 p-2 -m-2" : void 0,
          style: { display: loading ? "none" : "block", minHeight: loading ? 0 : 200 }
        }
      ),
      containerInvalid && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-red-600", children: "Complete your payment details to continue" })
    ] });
  }
);

// ../elements/src/elements/checkout-panel/components/KismetPayCheckoutPanel.tsx
import {
  forwardRef as forwardRef2,
  useEffect as useEffect2,
  useImperativeHandle as useImperativeHandle2,
  useMemo,
  useRef as useRef2,
  useState as useState2
} from "react";

// ../../../fixtures-gate1-public-pair/node_modules/@stripe/stripe-js/dist/index.mjs
function _typeof(obj) {
  "@babel/helpers - typeof";
  if (typeof Symbol === "function" && typeof Symbol.iterator === "symbol") {
    _typeof = function(obj2) {
      return typeof obj2;
    };
  } else {
    _typeof = function(obj2) {
      return obj2 && typeof Symbol === "function" && obj2.constructor === Symbol && obj2 !== Symbol.prototype ? "symbol" : typeof obj2;
    };
  }
  return _typeof(obj);
}
var RELEASE_TRAIN = "dahlia";
var runtimeVersionToUrlVersion = function runtimeVersionToUrlVersion2(version) {
  return version === 3 ? "v3" : version;
};
var ORIGIN = "https://js.stripe.com";
var STRIPE_JS_URL = "".concat(ORIGIN, "/").concat(RELEASE_TRAIN, "/stripe.js");
var V3_URL_REGEX = /^https:\/\/js\.stripe\.com\/v3\/?(\?.*)?$/;
var STRIPE_JS_URL_REGEX = /^https:\/\/js\.stripe\.com\/(v3|[a-z]+)\/stripe\.js(\?.*)?$/;
var EXISTING_SCRIPT_MESSAGE = "loadStripe.setLoadParameters was called but an existing Stripe.js script already exists in the document; existing script parameters will be used";
var isStripeJSURL = function isStripeJSURL2(url) {
  return V3_URL_REGEX.test(url) || STRIPE_JS_URL_REGEX.test(url);
};
var findScript = function findScript2() {
  var scripts = document.querySelectorAll('script[src^="'.concat(ORIGIN, '"]'));
  for (var i = 0; i < scripts.length; i++) {
    var script = scripts[i];
    if (!isStripeJSURL(script.src)) {
      continue;
    }
    return script;
  }
  return null;
};
var injectScript = function injectScript2(params) {
  var queryString = params && !params.advancedFraudSignals ? "?advancedFraudSignals=false" : "";
  var script = document.createElement("script");
  script.src = "".concat(STRIPE_JS_URL).concat(queryString);
  var headOrBody = document.head || document.body;
  if (!headOrBody) {
    throw new Error("Expected document.body not to be null. Stripe.js requires a <body> element.");
  }
  headOrBody.appendChild(script);
  return script;
};
var registerWrapper = function registerWrapper2(stripe, startTime) {
  if (!stripe || !stripe._registerWrapper) {
    return;
  }
  stripe._registerWrapper({
    name: "stripe-js",
    version: "9.7.0",
    startTime
  });
};
var stripePromise$1 = null;
var onErrorListener = null;
var onLoadListener = null;
var onError = function onError2(reject) {
  return function(cause) {
    reject(new Error("Failed to load Stripe.js", {
      cause
    }));
  };
};
var onLoad = function onLoad2(resolve, reject) {
  return function() {
    if (window.Stripe) {
      resolve(window.Stripe);
    } else {
      reject(new Error("Stripe.js not available"));
    }
  };
};
var loadScript = function loadScript2(params) {
  if (stripePromise$1 !== null) {
    return stripePromise$1;
  }
  stripePromise$1 = new Promise(function(resolve, reject) {
    if (typeof window === "undefined" || typeof document === "undefined") {
      resolve(null);
      return;
    }
    if (window.Stripe && params) {
      console.warn(EXISTING_SCRIPT_MESSAGE);
    }
    if (window.Stripe) {
      resolve(window.Stripe);
      return;
    }
    try {
      var script = findScript();
      if (script && params) {
        console.warn(EXISTING_SCRIPT_MESSAGE);
      } else if (!script) {
        script = injectScript(params);
      } else if (script && onLoadListener !== null && onErrorListener !== null) {
        var _script$parentNode;
        script.removeEventListener("load", onLoadListener);
        script.removeEventListener("error", onErrorListener);
        (_script$parentNode = script.parentNode) === null || _script$parentNode === void 0 ? void 0 : _script$parentNode.removeChild(script);
        script = injectScript(params);
      }
      onLoadListener = onLoad(resolve, reject);
      onErrorListener = onError(reject);
      script.addEventListener("load", onLoadListener);
      script.addEventListener("error", onErrorListener);
    } catch (error) {
      reject(error);
      return;
    }
  });
  return stripePromise$1["catch"](function(error) {
    stripePromise$1 = null;
    return Promise.reject(error);
  });
};
var initStripe = function initStripe2(maybeStripe, args, startTime) {
  if (maybeStripe === null) {
    return null;
  }
  var pk = args[0];
  if (typeof pk !== "string") {
    throw new Error("Expected publishable key to be of type string, got type ".concat(_typeof(pk), " instead."));
  }
  var isTestKey = pk.match(/^pk_test/);
  var version = runtimeVersionToUrlVersion(maybeStripe.version);
  var expectedVersion = RELEASE_TRAIN;
  if (isTestKey && version !== expectedVersion) {
    console.warn("Stripe.js@".concat(version, " was loaded on the page, but @stripe/stripe-js@").concat("9.7.0", " expected Stripe.js@").concat(expectedVersion, ". This may result in unexpected behavior. For more information, see https://docs.stripe.com/sdks/stripejs-versioning"));
  }
  var stripe = maybeStripe.apply(void 0, args);
  registerWrapper(stripe, startTime);
  return stripe;
};
var stripePromise;
var loadCalled = false;
var getStripePromise = function getStripePromise2() {
  if (stripePromise) {
    return stripePromise;
  }
  stripePromise = loadScript(null)["catch"](function(error) {
    stripePromise = null;
    return Promise.reject(error);
  });
  return stripePromise;
};
Promise.resolve().then(function() {
  return getStripePromise();
})["catch"](function(error) {
  if (!loadCalled) {
    console.warn(error);
  }
});
var loadStripe = function loadStripe2() {
  for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
    args[_key] = arguments[_key];
  }
  loadCalled = true;
  var startTime = Date.now();
  return getStripePromise().then(function(maybeStripe) {
    return initStripe(maybeStripe, args, startTime);
  });
};

// ../elements/src/elements/checkout-panel/helpers/payment-schedule.ts
function splitDueToday(schedule, checkIn, totalAmount) {
  if (!schedule || schedule.length <= 1) return null;
  const isDueNow = (e) => e.whenContext === "confirmedAt" && (!e.after || e.after <= 0);
  const dueToday = schedule.filter(isDueNow).reduce((s, e) => s + e.amount, 0);
  const balance = schedule.filter((e) => !isDueNow(e));
  if (dueToday <= 0 || balance.length === 0) return null;
  if (Math.abs(dueToday - totalAmount) < 0.01) return null;
  const balanceDue = balance.reduce((s, e) => s + e.amount, 0);
  const checkInDate = checkIn ? /* @__PURE__ */ new Date(checkIn + "T00:00:00") : null;
  let earliest = null;
  for (const e of balance) {
    let d = null;
    if (e.date) d = new Date(e.date);
    else if (e.whenContext === "checkIn" && checkInDate) {
      d = new Date(checkInDate);
      d.setDate(d.getDate() + (e.after ?? 0));
    } else if (e.whenContext === "confirmedAt") {
      d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() + (e.after ?? 0));
    }
    if (d && (!earliest || d < earliest)) earliest = d;
  }
  return {
    dueToday,
    balanceDue,
    balanceDueDate: earliest ? earliest.toISOString().slice(0, 10) : null
  };
}

// ../elements/src/elements/checkout-panel/abandoned-quotes.ts
var abandonedQuoteIds = state(
  "checkout-panel",
  "abandonedQuoteIds"
);

// ../elements/src/elements/checkout-panel/CheckoutPanel.payment-flow.ts
function getApiBase() {
  const cfg = window.__kismet_booking__;
  return (cfg && typeof cfg.apiBase === "string" ? cfg.apiBase : "").replace(/\/$/, "");
}

// ../elements/src/elements/checkout-panel/components/kismet-pay-submit-error.ts
var KismetPaySubmitError = class extends Error {
  constructor(message, stage, httpStatus) {
    super(message);
    this.name = "KismetPaySubmitError";
    this.stage = stage;
    this.httpStatus = httpStatus;
  }
};
function isKismetPaySubmitError(error) {
  if (!(error instanceof Error) || error.name !== "KismetPaySubmitError") return false;
  const stage = error.stage;
  return stage === "prepare" || stage === "card" || stage === "confirm";
}

// ../elements/src/elements/checkout-panel/components/KismetPayCheckoutPanel.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function toPaymentResult(setupIntentId, booking, bookingStatus = "succeeded") {
  return {
    _id: setupIntentId,
    confirmation: {
      reservationId: booking.guestyReservationId,
      confirmationCode: booking.confirmationCode ?? "",
      status: bookingStatus,
      // KIS-22426: carried through so the checkout and confirmation page show the real state.
      ...booking.state ? { state: booking.state } : {},
      ...booking.bookingStatusToken ? { bookingStatusToken: booking.bookingStatusToken } : {}
    }
  };
}
var KismetPayCheckoutPanel = forwardRef2(
  function KismetPayCheckoutPanel2({ publishableKey, amountCents, currency, vrSlug, checkIn, checkOut, guestsCount, ratePlanId, couponCode, sellerKey, onValidityChange, theme }, ref) {
    const themeAtMount = useRef2(theme);
    const containerRef = useRef2(null);
    const stripeRef = useRef2(null);
    const elementsRef = useRef2(null);
    const [error, setError] = useState2(null);
    const [ready, setReady] = useState2(false);
    const [attempt, setAttempt] = useState2(0);
    const [loadStage, setLoadStage] = useState2("stripe-js");
    const [failureStage, setFailureStage] = useState2();
    const [loadDurationMs, setLoadDurationMs] = useState2();
    const stripePromise2 = useMemo(
      () => publishableKey ? loadStripe(publishableKey) : null,
      [publishableKey, attempt]
    );
    useEffect2(() => {
      let cancelled = false;
      let loadingStage = "stripe-js";
      const startedAt = performance.now();
      setLoadStage(loadingStage);
      setFailureStage(void 0);
      setLoadDurationMs(void 0);
      let paymentElement = null;
      setReady(false);
      setError(null);
      onValidityChange?.(false);
      if (!stripePromise2) return;
      if (!containerRef.current) return;
      const dispose = () => {
        paymentElement?.destroy();
        paymentElement = null;
        elementsRef.current = null;
        stripeRef.current = null;
      };
      const fail = (message) => {
        if (cancelled) return;
        cancelled = true;
        window.clearTimeout(timeout);
        dispose();
        setFailureStage(loadingStage);
        setLoadStage("error");
        setLoadDurationMs(Math.round(performance.now() - startedAt));
        setReady(false);
        setError(message);
        onValidityChange?.(false);
      };
      const timeout = window.setTimeout(() => {
        fail("The secure payment form took too long to load. Try again or use another browser.");
      }, 2e4);
      (async () => {
        const stripe = await stripePromise2;
        if (cancelled || !containerRef.current) return;
        if (!stripe) throw new Error("The secure payment form could not load. Please try again.");
        loadingStage = "payment-element";
        setLoadStage(loadingStage);
        stripeRef.current = stripe;
        const elements = stripe.elements({
          mode: "setup",
          currency: currency.toLowerCase(),
          setupFutureUsage: "off_session",
          paymentMethodTypes: ["card"],
          // KIS-23602: a host theme, or the styling this form always had.
          appearance: stripeAppearanceFromTheme(themeAtMount.current)
        });
        elementsRef.current = elements;
        paymentElement = elements.create("payment", {
          layout: "tabs",
          // Name/email already collected in GuestInfoForm — supplied at confirmSetup.
          fields: { billingDetails: { name: "never", email: "never" } }
        });
        paymentElement.on("ready", () => {
          if (!cancelled) {
            window.clearTimeout(timeout);
            setLoadStage("ready");
            setLoadDurationMs(Math.round(performance.now() - startedAt));
            setReady(true);
            onValidityChange?.(false);
          }
        });
        paymentElement.on("change", (event) => {
          if (cancelled) return;
          onValidityChange?.(event.complete);
        });
        paymentElement.on("loaderror", (event) => {
          fail(event.error?.message ?? "The secure payment form could not load. Please try again.");
        });
        paymentElement.mount(containerRef.current);
      })().catch((err) => {
        fail(err instanceof Error ? err.message : "The secure payment form could not load. Please try again.");
      });
      return () => {
        cancelled = true;
        window.clearTimeout(timeout);
        dispose();
        onValidityChange?.(false);
      };
    }, [stripePromise2, currency, onValidityChange]);
    useImperativeHandle2(
      ref,
      () => ({
        submit: async (payload) => {
          const stripe = stripeRef.current;
          const elements = elementsRef.current;
          if (!stripe || !elements) throw new Error("Stripe not initialized");
          const guestRaw = payload.guest;
          const firstName = guestRaw?.firstName?.trim() ?? "";
          const lastName = guestRaw?.lastName?.trim() ?? "";
          const email = guestRaw?.email?.trim() ?? "";
          const phone = guestRaw?.phone?.trim() || null;
          const submitResult = await elements.submit();
          if (submitResult.error) {
            throw new Error(submitResult.error.message ?? "Form validation failed");
          }
          const apiBase = getApiBase();
          const prepareRes = await fetch(`${apiBase}/api/vr-reservations/kismet-pay/prepare`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              vrSlug,
              checkIn,
              checkOut,
              guestsCount,
              ...ratePlanId ? { ratePlanId } : {},
              guest: { firstName, lastName, email, ...phone ? { phone } : {} },
              ...couponCode ? { couponCode } : {},
              ...sellerKey ? { sellerKey } : {}
            })
          }).catch((prepareNetworkError) => {
            throw new KismetPaySubmitError(prepareNetworkError instanceof Error ? prepareNetworkError.message : "Could not start payment", "prepare");
          });
          if (!prepareRes.ok) {
            const data = await prepareRes.json().catch(() => ({}));
            throw new KismetPaySubmitError(data.message || data.error || `Could not start payment (${prepareRes.status})`, "prepare", prepareRes.status);
          }
          const prepared = await prepareRes.json();
          const existingBooking = prepared.existingBooking;
          if (existingBooking?.guestyReservationId) {
            return toPaymentResult(existingBooking.setupIntentId ?? "", existingBooking);
          }
          const preparedTotal = prepared.totalMinor ?? prepared.amountMinor;
          if (!Number.isSafeInteger(amountCents) || amountCents <= 0 || preparedTotal !== amountCents || prepared.currency?.toUpperCase() !== currency.toUpperCase()) {
            throw new KismetPaySubmitError("Your stay price changed. Please go back and review the updated rate before booking.", "prepare");
          }
          if (prepared.setupIntentStatus !== "succeeded") {
            const { error: confirmError, setupIntent } = await stripe.confirmSetup({
              elements,
              clientSecret: prepared.setupIntentClientSecret,
              redirect: "if_required",
              confirmParams: {
                payment_method_data: {
                  billing_details: {
                    name: `${firstName} ${lastName}`.trim() || void 0,
                    email: email || void 0,
                    ...phone ? { phone } : {}
                  }
                }
              }
            });
            if (confirmError) throw new KismetPaySubmitError(confirmError.message ?? "Card could not be saved", "card");
            if (!setupIntent || setupIntent.status !== "succeeded") {
              throw new KismetPaySubmitError(`Card setup did not complete (status: ${setupIntent?.status ?? "unknown"})`, "card");
            }
          }
          const fbp = typeof document !== "undefined" ? document.cookie.match(/(?:^|; )_fbp=([^;]*)/)?.[1] ?? void 0 : void 0;
          const fbc = typeof document !== "undefined" ? document.cookie.match(/(?:^|; )_fbc=([^;]*)/)?.[1] ?? void 0 : void 0;
          const confirmRes = await fetch(`${apiBase}/api/vr-reservations/kismet-pay/confirm`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              setupIntentId: prepared.setupIntentId,
              ...fbp ? { metaFbp: fbp } : {},
              ...fbc ? { metaFbc: fbc } : {}
            })
          }).catch((confirmNetworkError) => {
            throw new KismetPaySubmitError(confirmNetworkError instanceof Error ? confirmNetworkError.message : "Booking failed", "confirm");
          });
          if (!confirmRes.ok) {
            const data = await confirmRes.json().catch(() => ({}));
            throw new KismetPaySubmitError(data.message || data.error || `Booking failed (${confirmRes.status})`, "confirm", confirmRes.status);
          }
          const confirmed = await confirmRes.json().catch(() => {
            throw new KismetPaySubmitError("Booking failed", "confirm");
          });
          return toPaymentResult(prepared.setupIntentId, confirmed, confirmed.status);
        }
      }),
      [vrSlug, checkIn, checkOut, guestsCount, ratePlanId, amountCents, currency, couponCode, sellerKey]
    );
    return /* @__PURE__ */ jsxs2(
      "div",
      {
        className: "space-y-2",
        "data-payment-processor": "kismet-pay",
        "data-payment-load-stage": loadStage,
        "data-payment-failure-stage": failureStage,
        "data-payment-load-duration-ms": loadDurationMs,
        "data-payment-load-attempt": attempt + 1,
        children: [
          /* @__PURE__ */ jsx2("div", { ref: containerRef, id: "kismet-pay-payment-element" }),
          !ready && !error && /* @__PURE__ */ jsx2(
            "div",
            {
              className: "text-xs text-[var(--vr-text-muted)]",
              "aria-busy": "true",
              "aria-label": "Loading payment form",
              children: "Loading secure payment form\u2026"
            }
          ),
          error && /* @__PURE__ */ jsxs2("div", { role: "alert", className: "text-xs text-red-600 mt-1", children: [
            /* @__PURE__ */ jsx2("p", { children: error }),
            /* @__PURE__ */ jsx2("button", { type: "button", className: "mt-2 underline", onClick: () => setAttempt((value) => value + 1), children: "Reload payment form" })
          ] })
        ]
      }
    );
  }
);

// ../elements/src/elements/checkout-panel/components/StripeCheckoutPanel.tsx
import {
  forwardRef as forwardRef3,
  useEffect as useEffect3,
  useImperativeHandle as useImperativeHandle3,
  useMemo as useMemo2,
  useRef as useRef3,
  useState as useState3
} from "react";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var StripeCheckoutPanel = forwardRef3(
  function StripeCheckoutPanel2({ publishableKey, stripeAccount, amountCents, currency, onValidityChange, theme }, ref) {
    const themeAtMount = useRef3(theme);
    const containerRef = useRef3(null);
    const stripeRef = useRef3(null);
    const elementsRef = useRef3(null);
    const [error, setError] = useState3(null);
    const [ready, setReady] = useState3(false);
    const [attempt, setAttempt] = useState3(0);
    const [loadStage, setLoadStage] = useState3("stripe-js");
    const [failureStage, setFailureStage] = useState3();
    const [loadDurationMs, setLoadDurationMs] = useState3();
    const stripePromise2 = useMemo2(
      () => publishableKey ? stripeAccount ? loadStripe(publishableKey, { stripeAccount }) : loadStripe(publishableKey) : null,
      [publishableKey, stripeAccount, attempt]
    );
    useEffect3(() => {
      let cancelled = false;
      let loadingStage = "stripe-js";
      const startedAt = performance.now();
      setLoadStage(loadingStage);
      setFailureStage(void 0);
      setLoadDurationMs(void 0);
      let paymentElement = null;
      setReady(false);
      setError(null);
      onValidityChange?.(false);
      if (!stripePromise2) return;
      if (!containerRef.current) return;
      const dispose = () => {
        paymentElement?.destroy();
        paymentElement = null;
        elementsRef.current = null;
        stripeRef.current = null;
      };
      const fail = (message) => {
        if (cancelled) return;
        cancelled = true;
        window.clearTimeout(timeout);
        dispose();
        setFailureStage(loadingStage);
        setLoadStage("error");
        setLoadDurationMs(Math.round(performance.now() - startedAt));
        setReady(false);
        setError(message);
        onValidityChange?.(false);
      };
      const timeout = window.setTimeout(() => {
        fail("The secure payment form took too long to load. Try again or use another browser.");
      }, 2e4);
      (async () => {
        const stripe = await stripePromise2;
        if (cancelled || !containerRef.current) return;
        if (!stripe) throw new Error("The secure payment form could not load. Please try again.");
        loadingStage = "payment-element";
        setLoadStage(loadingStage);
        stripeRef.current = stripe;
        const elements = stripe.elements({
          mode: "payment",
          amount: amountCents,
          currency: currency.toLowerCase(),
          // Guesty's booking API owns collection. Offer only plain cards on
          // this route until another method has verified collection support.
          // `card` alone still lets Stripe display card-backed wallets, so
          // those are explicitly disabled below as well.
          paymentMethodTypes: ["card"],
          // Required to call createPaymentMethod({elements}) on a deferred
          // Payment Element — we mint the pm_ ourselves and hand it to Guesty.
          paymentMethodCreation: "manual",
          // KIS-23602: a host theme, or the styling this form always had.
          appearance: stripeAppearanceFromTheme(themeAtMount.current),
          setupFutureUsage: "off_session"
        });
        elementsRef.current = elements;
        paymentElement = elements.create("payment", {
          layout: "tabs",
          wallets: { applePay: "never", googlePay: "never", link: "never" }
        });
        paymentElement.on("ready", () => {
          if (!cancelled) {
            window.clearTimeout(timeout);
            setLoadStage("ready");
            setLoadDurationMs(Math.round(performance.now() - startedAt));
            setReady(true);
            onValidityChange?.(false);
          }
        });
        paymentElement.on("change", (event) => {
          if (cancelled) return;
          onValidityChange?.(event.complete);
        });
        paymentElement.on("loaderror", (event) => {
          fail(event.error?.message ?? "The secure payment form could not load. Please try again.");
        });
        paymentElement.mount(containerRef.current);
      })().catch((err) => {
        fail(err instanceof Error ? err.message : "The secure payment form could not load. Please try again.");
      });
      return () => {
        cancelled = true;
        window.clearTimeout(timeout);
        dispose();
        onValidityChange?.(false);
      };
    }, [stripePromise2, amountCents, currency, onValidityChange]);
    useImperativeHandle3(
      ref,
      () => ({
        submit: async (payload) => {
          const stripe = stripeRef.current;
          const elements = elementsRef.current;
          if (!stripe || !elements) throw new Error("Stripe not initialized");
          const guestRaw = payload.guest;
          const firstName = guestRaw?.firstName?.trim() ?? "";
          const lastName = guestRaw?.lastName?.trim() ?? "";
          const email = guestRaw?.email?.trim() ?? "";
          const submitResult = await elements.submit();
          if (submitResult.error) {
            throw new Error(submitResult.error.message ?? "Form validation failed");
          }
          const { paymentMethod, error: pmError } = await stripe.createPaymentMethod({
            elements,
            params: {
              billing_details: {
                name: `${firstName} ${lastName}`.trim(),
                email
              }
            }
          });
          if (pmError) throw new Error(pmError.message ?? "Failed to create payment method");
          if (!paymentMethod) throw new Error("No PaymentMethod returned");
          if (paymentMethod.type !== "card" || !paymentMethod.card || paymentMethod.card.wallet) {
            throw new Error("Please enter your card details directly to complete this booking.");
          }
          return { _id: paymentMethod.id };
        }
      }),
      []
    );
    return /* @__PURE__ */ jsxs3(
      "div",
      {
        className: "space-y-2",
        "data-payment-processor": "guesty-stripe",
        "data-payment-load-stage": loadStage,
        "data-payment-failure-stage": failureStage,
        "data-payment-load-duration-ms": loadDurationMs,
        "data-payment-load-attempt": attempt + 1,
        children: [
          /* @__PURE__ */ jsx3("div", { ref: containerRef, id: "stripe-payment-element" }),
          !ready && !error && /* @__PURE__ */ jsx3(
            "div",
            {
              className: "text-xs text-[var(--vr-text-muted)]",
              "aria-busy": "true",
              "aria-label": "Loading payment form",
              children: "Loading secure payment form\u2026"
            }
          ),
          error && /* @__PURE__ */ jsxs3("div", { role: "alert", className: "text-xs text-red-600 mt-1", children: [
            /* @__PURE__ */ jsx3("p", { children: error }),
            /* @__PURE__ */ jsx3("button", { type: "button", className: "mt-2 underline", onClick: () => setAttempt((value) => value + 1), children: "Reload payment form" })
          ] })
        ]
      }
    );
  }
);

// src/guest-checkout/payment-rails/payment-rail-submit.ts
var BANK_CHECK_POPUP_POLL_MILLISECONDS = 500;
function processorFormSubmit({ processorForm, details, quote }) {
  return processorForm.submit({
    amount: quote.totalMinor / 100,
    currency: quote.currency,
    quoteId: details.quoteId,
    guest: { firstName: details.guest.firstName, lastName: details.guest.lastName, email: details.guest.email, phone: details.guest.phone },
    ...details.attribution?.kidSid ? { kidSid: details.attribution.kidSid } : {},
    ...details.attribution?.bookingSource ? { bookingSource: details.attribution.bookingSource } : {}
  });
}
function waitForBankCheck(bankCheckUrl) {
  const bankWindow = window.open(bankCheckUrl, "_blank", "width=500,height=600");
  if (!bankWindow) return Promise.resolve();
  return new Promise((resolve) => {
    const closedCheck = setInterval(() => {
      if (!bankWindow.closed) return;
      clearInterval(closedCheck);
      resolve();
    }, BANK_CHECK_POPUP_POLL_MILLISECONDS);
  });
}
async function bookWithPaymentToken(input) {
  const tokenResult = await processorFormSubmit(input);
  if (tokenResult.threeDS?.authURL) await waitForBankCheck(tokenResult.threeDS.authURL);
  const { details, adapter, paymentRail, selection } = input;
  const { intent, addOnIds: _addOnIds, paymentScheduleId: _paymentScheduleId, ...choices } = selection;
  if (!adapter.book) return { ok: false, status: 503, message: "Online payment is not set up for this home yet. Nothing was booked." };
  try {
    return await adapter.book({
      quoteId: details.quoteId,
      paymentToken: tokenResult._id,
      paymentRail,
      guest: details.guest,
      stay: { property: intent.property, checkIn: intent.checkIn, checkOut: intent.checkOut, guests: intent.guests },
      choices,
      expectedTotal: details.expectedTotal,
      acceptedPolicies: details.acceptedPolicies ?? [],
      ...details.attribution ? { attribution: details.attribution } : {}
    });
  } catch {
    return { ok: false, outcomeUnknown: true };
  }
}
async function bookWithKismetPay(input) {
  let tokenResult;
  try {
    tokenResult = await processorFormSubmit(input);
  } catch (kismetPayError) {
    if (!isKismetPaySubmitError(kismetPayError) || kismetPayError.stage !== "confirm") throw kismetPayError;
    if (kismetPayError.httpStatus === void 0 || kismetPayError.httpStatus >= 500) return { ok: false, outcomeUnknown: true };
    return { ok: false, status: kismetPayError.httpStatus, message: kismetPayError.message };
  }
  const confirmation = tokenResult.confirmation;
  if (!confirmation?.reservationId) return { ok: false, outcomeUnknown: true };
  return { ok: true, reservationId: confirmation.reservationId, confirmationCode: confirmation.confirmationCode ?? "", status: confirmation.status };
}

// src/guest-checkout/payment-rails/GuestCheckoutProcessorRail.tsx
import { jsx as jsx4 } from "react/jsx-runtime";
var GuestCheckoutProcessorRail = forwardRef4(function GuestCheckoutProcessorRail2(props, forwardedRef) {
  const { mountableRail, quote, adapter, selection, vacationRentalSlug, appliedPromoCode, processorFormTheme, onCardValidityChange } = props;
  const guestyPayStyles = useMemo3(() => guestyPayStylesFromTheme(processorFormTheme), [processorFormTheme]);
  const processorFormRef = useRef4(null);
  const paymentRail = mountableRail.rail;
  useImperativeHandle4(
    forwardedRef,
    () => ({
      submit: async (details) => {
        if (!processorFormRef.current) throw new GuestCheckoutCardNotReadyError();
        const submitInput = { processorForm: processorFormRef.current, details, quote, selection };
        return paymentRail === "kismet-pay" ? bookWithKismetPay(submitInput) : bookWithPaymentToken({ ...submitInput, paymentRail, adapter });
      }
    }),
    [adapter, paymentRail, quote, selection]
  );
  if (mountableRail.rail === "stripe") {
    return /* @__PURE__ */ jsx4(
      StripeCheckoutPanel,
      {
        ref: processorFormRef,
        publishableKey: mountableRail.stripe.publishableKey,
        stripeAccount: mountableRail.stripe.accountId,
        theme: processorFormTheme,
        amountCents: quote.totalMinor,
        currency: quote.currency,
        onValidityChange: onCardValidityChange
      }
    );
  }
  if (mountableRail.rail === "kismet-pay") {
    return /* @__PURE__ */ jsx4(
      KismetPayCheckoutPanel,
      {
        ref: processorFormRef,
        publishableKey: mountableRail.kismetPay.publishableKey,
        sellerKey: mountableRail.kismetPay.sellerKey,
        theme: processorFormTheme,
        amountCents: quote.totalMinor,
        currency: quote.currency,
        vrSlug: vacationRentalSlug,
        checkIn: selection.intent.checkIn,
        checkOut: selection.intent.checkOut,
        guestsCount: selection.intent.guests,
        ratePlanId: selection.ratePlanId,
        couponCode: appliedPromoCode,
        onValidityChange: onCardValidityChange
      }
    );
  }
  return /* @__PURE__ */ jsx4(
    GuestyPayCardForm,
    {
      ref: processorFormRef,
      providerId: mountableRail.guestyPay.providerId,
      listingId: mountableRail.guestyPay.listingId,
      styles: guestyPayStyles,
      amount: quote.totalMinor / 100,
      currency: quote.currency,
      onValidityChange: onCardValidityChange
    }
  );
});

// src/guest-checkout/guest-checkout-from-checkout-panel-quote.ts
var dollarsToCents = (amountInDollars) => Math.round(amountInDollars * 100);
function quoteLineKindOfInvoiceItem(invoiceItem) {
  if (invoiceItem.adjustableBy === "pets") return "pet";
  if (invoiceItem.type === "TAX") return "tax";
  if (invoiceItem.type === "DISCOUNT" || invoiceItem.type === "PROMOTION" || invoiceItem.normalType === "CO") return "discount";
  if (invoiceItem.type === "CLEANING_FEE" || invoiceItem.type === "ADDITIONAL" || invoiceItem.normalType === "CF" || invoiceItem.normalType === "AFE") return "fee";
  if (invoiceItem.type === "ACCOMMODATION_FARE" || invoiceItem.normalType === "AF") return "rent";
  return void 0;
}
function quoteLineFromInvoiceItem(invoiceItem) {
  const quoteLineKind = quoteLineKindOfInvoiceItem(invoiceItem);
  return {
    label: invoiceItem.title,
    amountMinor: dollarsToCents(invoiceItem.amount),
    ...quoteLineKind ? { kind: quoteLineKind } : {},
    ...invoiceItem.type !== void 0 ? { type: invoiceItem.type } : {},
    ...invoiceItem.normalType !== void 0 ? { normalType: invoiceItem.normalType } : {},
    ...invoiceItem.adjustableBy !== void 0 ? { adjustableBy: invoiceItem.adjustableBy } : {},
    ...invoiceItem.description !== void 0 ? { description: invoiceItem.description } : {}
  };
}
function quoteLinesFromPricing(pricing) {
  const invoiceItemLines = pricing.invoiceItems.map(quoteLineFromInvoiceItem);
  const rentIsAnInvoiceItem = invoiceItemLines.some((quoteLine) => quoteLine.kind === "rent");
  return rentIsAnInvoiceItem || !(pricing.fareAccommodation > 0) ? invoiceItemLines : [{ label: "Accommodation", amountMinor: dollarsToCents(pricing.fareAccommodation), kind: "rent" }, ...invoiceItemLines];
}
function guestCheckoutQuoteFromCheckoutPanelQuote(checkoutPanelQuote, context = {}) {
  const pricing = checkoutPanelQuote.pricing;
  if (!pricing) return void 0;
  const totalMinor = dollarsToCents(pricing.hostPayout);
  const paymentSplit = splitDueToday(checkoutPanelQuote.paymentSchedule?.payments, checkoutPanelQuote.checkIn, pricing.hostPayout);
  const datedSplit = paymentSplit?.balanceDueDate ? { dueToday: paymentSplit.dueToday, balanceDue: paymentSplit.balanceDue, balanceDueDate: paymentSplit.balanceDueDate } : void 0;
  const pricedRatePlans = checkoutPanelQuote.ratePlans.flatMap((ratePlan) => ratePlan.pricing ? [{ ratePlan, ratePlanPricing: ratePlan.pricing }] : []);
  const travelCoveragePlans = checkoutPanelQuote.travelCoverage ?? [];
  const selectedTravelCoveragePlan = travelCoveragePlans.find((plan) => plan.feeId === context.selectedTravelCoverageFeeId);
  return {
    id: checkoutPanelQuote.quoteId,
    version: checkoutPanelQuote.quoteId,
    expiresAt: checkoutPanelQuote.expiresAt,
    currency: pricing.currency,
    totalMinor,
    dueNowMinor: datedSplit ? dollarsToCents(datedSplit.dueToday) : totalMinor,
    lines: quoteLinesFromPricing(pricing),
    installments: datedSplit ? [{ id: "balance", amountMinor: dollarsToCents(datedSplit.balanceDue), date: datedSplit.balanceDueDate }] : [],
    cancellation: checkoutPanelQuote.cancellation?.description ?? "",
    consents: (checkoutPanelQuote.effectivePolicies ?? []).map((policy) => ({
      id: policy.policyType,
      version: context.policyVersion ?? "current",
      text: policy.title ?? policy.policyType,
      url: policy.url,
      ...checkoutPanelQuote.requireExplicitConsent ? { required: true } : {}
    })),
    // Today's checkout always offers the promo field; the PMS answers whether a code is valid.
    promoCodeEntryOffered: true,
    ...pricedRatePlans.length > 1 ? {
      ratePlanOptions: pricedRatePlans.map(({ ratePlan, ratePlanPricing }) => ({
        id: ratePlan.id,
        label: ratePlan.name,
        totalMinor: dollarsToCents(ratePlanPricing.hostPayout),
        ...ratePlan.cancellation?.description ? { cancellation: ratePlan.cancellation.description } : {},
        selected: ratePlan.id === checkoutPanelQuote.ratePlanId
      }))
    } : {},
    ...checkoutPanelQuote.petsAllowed !== void 0 && typeof context.maximumPets === "number" ? { petOffer: { allowed: checkoutPanelQuote.petsAllowed, count: context.petCount ?? 0, maximum: context.maximumPets } } : {},
    ...travelCoveragePlans.length > 0 ? {
      insuranceOffer: {
        providerLabel: context.travelCoverageProviderLabel ?? "Travel protection",
        amountMinor: selectedTravelCoveragePlan ? dollarsToCents(selectedTravelCoveragePlan.amount) : 0,
        disclosureUrl: TRAVEL_COVERAGE_BROCHURE_URL,
        // Guesty's travel protection provider needs the guest's address (KIS-20642).
        guestAddressRequired: true,
        plans: travelCoveragePlans.map((plan) => ({
          id: plan.feeId,
          label: plan.name,
          ...plan.description ? { summary: plan.description } : {},
          amountMinor: dollarsToCents(plan.amount),
          selected: plan.feeId === context.selectedTravelCoverageFeeId
        }))
      }
    } : {}
  };
}
export {
  GuestCheckoutProcessorRail,
  guestCheckoutQuoteFromCheckoutPanelQuote,
  quoteLineFromInvoiceItem,
  quoteLineKindOfInvoiceItem
};
