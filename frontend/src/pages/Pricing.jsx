import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "./Pricing.css";

function formatPrice(amount, currency = "INR") {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(amount / 100);
}

async function fetchPricing(interval) {
    const response = await api.get("/pricing", {
        params: { interval },
    });

    return response.data.data;
}

function formatDailyLimit(value) {
    if (value === null || value === undefined) {
        return "Not specified";
    }

    if (typeof value === "number") {
        return `${value} images per day`;
    }

    if (typeof value === "string") {
        return value.toLowerCase() === "unlimited"
            ? "Unlimited daily generations"
            : `${value} images per day`;
    }

    if (typeof value === "object") {
        if (value.unlimited === true) {
            return "Unlimited daily generations";
        }

        const limit = value.limit ?? value.value ?? value.count;

        if (limit !== undefined) {
            return `${limit} images per day`;
        }

        return Object.entries(value)
            .map(([key, item]) => `${key}: ${item}`)
            .join(", ");
    }

    return String(value);
}

function getPlanFeatures(plan) {
    const entitlements = plan.entitlements;

    return [
        `${entitlements.monthly_credits} credits per month`,
        formatDailyLimit(entitlements.daily_image_limit),
        `${entitlements.hourly_image_limit} images per hour`,
        `Quality: ${entitlements.quality_levels.join(", ")}`,
        entitlements.commercial_use
            ? "Commercial use included"
            : "Personal use only",
        `Relax allowance: ${entitlements.relax_allowance} per month`,
        entitlements.can_buy_credit_packs
            ? "Credit packs available"
            : "No credit pack purchases",
        `Support: ${entitlements.support_level.replace("_", " ")}`,
    ];
}

function Pricing() {
    const [interval, setInterval] = useState("monthly");
    const [selectedPlanCode, setSelectedPlanCode] = useState(null);
    const [showPlanDetails, setShowPlanDetails] = useState(true);

    const {
        data,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["pricing", interval],
        queryFn: () => fetchPricing(interval),
    });

    const selectedPlan = data?.plans?.find(
        (plan) => plan.code === selectedPlanCode
    );

    useEffect(() => {
        function handleEscape(event) {
            if (event.key === "Escape") {
                setSelectedPlanCode(null);
            }
        }

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, []);

    function openPlanModal(plan) {
        setSelectedPlanCode(plan.code);
        setShowPlanDetails(true);
    }

    function closePlanModal() {
        setSelectedPlanCode(null);
    }

    return (
        <div className="pricing-page">
            <header className="pricing-header">
                <Link to="/" className="pricing-brand">
                    Zden
                </Link>

                <nav>
                    <Link to="/">Home</Link>
                    <Link to="/login">Log in</Link>
                    <Link to="/register" className="pricing-nav-button">
                        Get started
                    </Link>
                </nav>
            </header>

            <main className="pricing-main">
                <section className="pricing-hero">
                    <span className="pricing-eyebrow">
                        SIMPLE AND TRANSPARENT PRICING
                    </span>

                    <h1>
                        Create more.
                        <span> Imagine further.</span>
                    </h1>

                    <p>
                        Choose a plan that fits your creative workflow.
                        Start for free and scale as your ideas grow.
                    </p>

                    <div className="billing-toggle">
                        <button
                            className={interval === "monthly" ? "active" : ""}
                            onClick={() => setInterval("monthly")}
                        >
                            Monthly
                        </button>

                        <button
                            className={interval === "annual" ? "active" : ""}
                            onClick={() => setInterval("annual")}
                        >
                            Annual
                            <span>Save 2 months</span>
                        </button>
                    </div>
                </section>

                {isLoading && (
                    <div className="pricing-status">
                        Loading pricing plans...
                    </div>
                )}

                {isError && (
                    <div className="pricing-error">
                        {error?.response?.data?.message ||
                            "Unable to load pricing. Please try again."}
                    </div>
                )}

                {data && (
                    <>
                        <section className="pricing-grid">
                            {data.plans.map((plan) => {
                                const pricing = plan.pricing;
                                const isSelected =
                                    selectedPlanCode === plan.code;

                                return (
                                    <article
                                        key={plan.code}
                                        className={`pricing-card pricing-${plan.code} ${
                                            isSelected ? "selected" : ""
                                        }`}
                                        role="button"
                                        tabIndex={0}
                                        aria-pressed={isSelected}
                                        onClick={() => openPlanModal(plan)}
                                        onKeyDown={(event) => {
                                            if (
                                                event.key === "Enter" ||
                                                event.key === " "
                                            ) {
                                                event.preventDefault();
                                                openPlanModal(plan);
                                            }
                                        }}
                                    >
                                        <h2>{plan.name}</h2>

                                        <p className="plan-description">
                                            {plan.description}
                                        </p>

                                        <div className="plan-price">
                                            <strong>
                                                {formatPrice(
                                                    pricing.amount,
                                                    pricing.currency
                                                )}
                                            </strong>

                                            <span>
                                                / {interval === "annual"
                                                    ? "year"
                                                    : "month"}
                                            </span>
                                        </div>

                                        {interval === "annual" &&
                                            pricing.annual_savings > 0 && (
                                                <p className="annual-savings">
                                                    Save{" "}
                                                    {formatPrice(
                                                        pricing.annual_savings,
                                                        pricing.currency
                                                    )}{" "}
                                                    per year
                                                </p>
                                            )}

                                        <p className="tax-note">
                                            {pricing.tax.enabled
                                                ? `${pricing.tax.rate}% ${pricing.tax.name} extra`
                                                : "Taxes not applicable"}
                                        </p>

                                        <div className="plan-total">
                                            Total:{" "}
                                            {formatPrice(
                                                pricing.total_amount,
                                                pricing.currency
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className="plan-button"
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                openPlanModal(plan);
                                            }}
                                        >
                                            {plan.code === "free"
                                                ? "Get started free"
                                                : "Choose " + plan.name}
                                        </button>

                                        <div className="plan-divider" />

                                        <h3>Plan features</h3>

                                        {getPlanFeatures(plan).map(
                                            (feature, index) => (
                                                <p key={index}>{feature}</p>
                                            )
                                        )}
                                    </article>
                                );
                            })}
                        </section>

                        <section className="credit-packs-section">
                            <h2>Need more credits?</h2>

                            <p>
                                Get additional credits whenever you need them.
                            </p>

                            <div className="credit-packs-grid">
                                {data.credit_packs
                                    .filter((pack) => pack.is_active)
                                    .map((pack) => (
                                        <article key={pack.credits}>
                                            <strong>
                                                {pack.credits} credits
                                            </strong>

                                            <span>
                                                {formatPrice(
                                                    pack.amount,
                                                    pack.currency
                                                )}
                                            </span>
                                        </article>
                                    ))}
                            </div>
                        </section>
                    </>
                )}
            </main>

            {/* PLAN SELECTION MODAL */}

            {selectedPlan && (
                <div
                    className="plan-modal-overlay"
                    onClick={closePlanModal}
                >
                    <section
                        className="plan-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="plan-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="plan-modal-close"
                            onClick={closePlanModal}
                            aria-label="Close plan details"
                        >
                            ×
                        </button>

                        <div className="plan-modal-content">
                            <div className="plan-modal-left">
                                <h2 id="plan-modal-title">
                                    Get {selectedPlan.name}
                                </h2>

                                <p>
                                    Review your selected plan before
                                    continuing.
                                </p>

                                <Link
                                    to={`/register?plan=${selectedPlan.code}&interval=${interval}`}
                                    className="plan-modal-continue"
                                >
                                    Continue to sign up
                                    <span>→</span>
                                </Link>

                                <p className="plan-modal-note">
                                    You can sign up or log in to continue.
                                    No payment will be made at this stage.
                                </p>
                            </div>

                            <div className="plan-modal-right">
                                <h3>Plan information</h3>

                                <div className="plan-modal-details">
                                    <button
                                        type="button"
                                        className="plan-details-toggle"
                                        onClick={() =>
                                            setShowPlanDetails(!showPlanDetails)
                                        }
                                    >
                                        <span>
                                            {selectedPlan.name} includes
                                        </span>
                                        <span>
                                            {showPlanDetails ? "⌃" : "⌄"}
                                        </span>
                                    </button>

                                    {showPlanDetails && (
                                        <div className="plan-modal-features">
                                            {getPlanFeatures(selectedPlan).map(
                                                (feature, index) => (
                                                    <p key={index}>
                                                        <span>✓</span>
                                                        {feature}
                                                    </p>
                                                )
                                            )}
                                        </div>
                                    )}

                                    <div className="plan-modal-billing">
                                        <h4>Billing</h4>

                                        <div className="billing-toggle modal-billing-toggle">
                                            <button
                                                className={
                                                    interval === "monthly"
                                                        ? "active"
                                                        : ""
                                                }
                                                onClick={() =>
                                                    setInterval("monthly")
                                                }
                                            >
                                                Monthly
                                            </button>

                                            <button
                                                className={
                                                    interval === "annual"
                                                        ? "active"
                                                        : ""
                                                }
                                                onClick={() =>
                                                    setInterval("annual")
                                                }
                                            >
                                                Annual
                                            </button>
                                        </div>

                                        {selectedPlan.pricing.annual_savings >
                                            0 && (
                                            <p className="annual-savings">
                                                Annual savings:{" "}
                                                {formatPrice(
                                                    selectedPlan.pricing
                                                        .annual_savings,
                                                    selectedPlan.pricing.currency
                                                )}
                                            </p>
                                        )}
                                    </div>

                                    <div className="plan-modal-price-breakdown">
                                        <div>
                                            <span>Plan price</span>
                                            <strong>
                                                {formatPrice(
                                                    selectedPlan.pricing.amount,
                                                    selectedPlan.pricing.currency
                                                )}
                                            </strong>
                                        </div>

                                        {selectedPlan.pricing.tax.enabled && (
                                            <div>
                                                <span>
                                                    {selectedPlan.pricing.tax.name} (
                                                    {selectedPlan.pricing.tax.rate}%)
                                                </span>
                                                <strong>
                                                    {formatPrice(
                                                        selectedPlan.pricing.tax.amount,
                                                        selectedPlan.pricing.currency
                                                    )}
                                                </strong>
                                            </div>
                                        )}

                                        <div className="plan-modal-total">
                                            <span>Total payable</span>
                                            <strong>
                                                {formatPrice(
                                                    selectedPlan.pricing.total_amount,
                                                    selectedPlan.pricing.currency
                                                )}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default Pricing;
