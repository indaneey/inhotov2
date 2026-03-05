import PaystackPop from "@paystack/inline-js";
import { alert, confirm, prompt, toast } from "./dialogs";
import { ActionModal } from "./actionModal";

//
/**
 * Subscribe with In-App Purchases
 */

const inAppConfig = {
  REMOTE_SERVER: `${env.app_url}`,

  IAPTIC_CONFIG: {
    appName: "",
    apiKey: "",
  },

  APPLE_SUBSCRIPTIONS: [
    "demo_monthly_basic",
    "demo_weekly_basic",
    "monthly_with_intro",
    "monthy_with_discounts",
  ],

  GOOGLE_SUBSCRIPTIONS: [
    "inhoto_monthly_30",
    "inhoto_yearly_365",
    "inhoto_weekly_07",
  ],

  TEST_SUBSCRIPTIONS: [
    "test-subscription",
    // 'test-subscription-active',
  ],
  plans: {
    monthly: {},
    yearly: {},
    weekly: {},
  },
};

const {
  APPLE_SUBSCRIPTIONS,
  GOOGLE_SUBSCRIPTIONS,
  IAPTIC_CONFIG,
  TEST_SUBSCRIPTIONS,
  REMOTE_SERVER,
} = inAppConfig;
function endpoint(path) {
  return REMOTE_SERVER + path;
}

//UPDATE THE CARD PRICE
const yearlyCard = document.querySelector('[data-plan="yearly"]');
const monthlyCard = document.querySelector('[data-plan="monthly"]');
const weeklyCard = document.querySelector('[data-plan="weekly"]');
document.addEventListener("deviceready", async () => {
  const inAppSubscriptionService = {
    logger: new CdvPurchase.Logger(
      { verbosity: CdvPurchase.LogLevel.DEBUG },
      "SubscriptionService"
    ),
    store: CdvPurchase.store,
    getUsername: null,
    isThisOwned: false,

    async initialize() {
      this.store.applicationUsername = window.Auth?.currentUser?.id;
      this.getUsername = window.Auth?.currentUser?.id;

      this.logger.debug("initialize");
      // We will initialize the in-app purchase plugin here.
      // We should first register all our products or we cannot use them in the app.

      const products = [
        ...APPLE_SUBSCRIPTIONS.map((id) => ({
          id,
          platform: CdvPurchase.Platform.APPLE_APPSTORE,
          type: CdvPurchase.ProductType.PAID_SUBSCRIPTION,
        })),
        ...GOOGLE_SUBSCRIPTIONS.map((id) => ({
          id,
          platform: CdvPurchase.Platform.GOOGLE_PLAY,
          type: CdvPurchase.ProductType.PAID_SUBSCRIPTION,
        })),
        ...TEST_SUBSCRIPTIONS.map((id) => ({
          id,
          platform: CdvPurchase.Platform.TEST,
          type: CdvPurchase.ProductType.PAID_SUBSCRIPTION,
        })),
      ];

      this.store.register(products);

      // Setup the receipt validator service.
      const iaptic = new CdvPurchase.Iaptic(IAPTIC_CONFIG);
      // this.store.validator = iaptic.validator;
      this.store.validator = async (receipt, callback) => {
        console.log("Validator IN APP", receipt);

        CdvPurchase.Utils.ajax(this.store.log, {
          url: endpoint(`/webhooks/inappandroid/verify`),
          method: "POST",
          data: {
            user: window.Auth?.currentUser?.id,
            ...receipt,
          },
          success: (body) => {
            console.log(body, "body");
            if (body.success) {
              this.isThisOwned = true;
              callback({
                ok: true,
                data: {
                  id: receipt.productId,
                  latest_receipt: true,
                  transaction: body.data?.transaction,
                  date: new Date(),
                },
              });
              toast("Receipt validated successfully");
            } else {
              callback({
                ok: false,
                data: {
                  id: receipt.productId,
                  latest_receipt: true,
                  transaction: body.data?.transaction,
                  date: new Date(),
                },
              });
              this.isThisOwned = false;
              toast("Receipt validation failed");
            }
          },
          error: (statusCode, statusText) => {
            this.logger.debug(
              "InHoto Validator: error: " + statusCode + " " + statusText
            );
          },
        });
      };
      this.store.verbosity = CdvPurchase.LogLevel.DEBUG;

      this.setupEventHandlers();

      // Load information about products and purchases
      return this.store
        .initialize([
          CdvPurchase.Platform.GOOGLE_PLAY,
          CdvPurchase.Platform.TEST,
          {
            platform: CdvPurchase.Platform.APPLE_APPSTORE,
            options: {
              needAppReceipt: true,
              discountEligibilityDeterminer:
                iaptic.appStoreDiscountEligibilityDeterminer,
            },
          },
        ])
        .then((value) => {
          this.logger.debug("initialize: success");
          console.log("initialize: success", value);
          //   this.state.set({ subscriptionServiceReady: true });

          const products = this.getProducts(
            window.cordova.platformId || "android"
          );

          if (products.yearly) {
            const data = products.yearly;
            yearlyCard.querySelector(".plan-title").textContent = `Yearly / ${(
              products.monthly?.pricing?.priceMicros / 1000000 -
              (products.monthly?.pricing?.priceMicros / 1000000 / 100) * 25
            )?.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} ${data.pricing.currency}`;
            yearlyCard.querySelector(
              ".plan-subtext"
            ).textContent = `12 months at ${
              data?.offers[1]
                ? data?.offers[1].pricingPhases[0]?.price
                : data.pricing?.price
            } ${data.pricing?.currency}/year`;
          }
          if (products.monthly) {
            const data = products.monthly;
            monthlyCard.querySelector(
              ".plan-title"
            ).textContent = `Monthly / ${data.pricing?.price} ${data.pricing.currency}`;
            monthlyCard.querySelector(".plan-subtext").textContent = `1 Month`;
          }
          if (products.weekly) {
            const data = products.weekly;
            weeklyCard.querySelector(
              ".plan-title"
            ).textContent = `Weekly / ${data.pricing?.price} ${data.pricing.currency}`;
            weeklyCard.querySelector(".plan-subtext").textContent = `1 Week`;
          }
        });
    },

    getOffers(type) {
      if (!this.store) return null;
      // return this.store.products[0].offers[0]
      const monthlyProduct =
        type == "android"
          ? this.store.get("inhoto_monthly_30")
          : this.store.get("inhoto_monthly_30");
      const yearlyProduct =
        type == "android"
          ? this.store.get("inhoto_yearly_365")
          : this.store.get("inhoto_yearly_365");
      const weeklyProduct =
        type == "android"
          ? this.store.get("inhoto_weekly_07")
          : this.store.get("inhoto_weekly_07");
      return {
        monthly: monthlyProduct.getOffer(),
        yearly: yearlyProduct.getOffer(),
        weekly: weeklyProduct?.getOffer(),
      };
    },

    getProducts(type = "android") {
      if (!this.store) return null;
      // return this.store.products[0].offers[0]
      const monthlyProduct =
        type == "android"
          ? this.store.get("inhoto_monthly_30")
          : this.store.get("inhoto_monthly_30");
      const yearlyProduct =
        type == "android"
          ? this.store.get("inhoto_yearly_365")
          : this.store.get("inhoto_yearly_365");
      const weeklyProduct =
        type == "android"
          ? this.store.get("inhoto_weekly_07")
          : this.store.get("inhoto_weekly_07");
      return {
        monthly: monthlyProduct,
        yearly: yearlyProduct,
        weekly: weeklyProduct,
      };
    },

    stateUpdates() {
      this.logger.debug("stateUpdates");

      // subscription purchases sorted by expiry date
      const sortedSubscriptions = this.store.verifiedPurchases
        .filter((purchase) => {
          const product = this.store.get(purchase.id, purchase.platform);
          return product?.type === CdvPurchase.ProductType.PAID_SUBSCRIPTION;
        })
        .sort(
          (a, b) =>
            (a.expiryDate ?? a.purchaseDate ?? 0) -
            (b.expiryDate ?? b.purchaseDate ?? 0)
        );

      // active one
      const activeSubscription = this.store.verifiedPurchases.find(
        (purchase) => {
          const product = this.store.get(purchase.id, purchase.platform);
          return (
            product?.type === CdvPurchase.ProductType.PAID_SUBSCRIPTION &&
            product.owned
          );
        }
      );

      // no active one, show info about the expired one
      const expiredSubscription = activeSubscription
        ? undefined
        : sortedSubscriptions.slice(-1)[0];

      return { activeSubscription, expiredSubscription };
    },

    setupEventHandlers() {
      this.logger.debug("setupEventHandlers");

      this.store
        .when()
        .productUpdated(() => {
          this.logger.debug("productUpdated");
          // this.state.set({
          //   products: this.store.products,
          //   ...this.stateUpdates()
          // });
        })
        .receiptsReady(() => {
          this.logger.debug("receiptsReady");
          // this.state.set({
          //   transactions: this.store.localTransactions,
          //   ...this.stateUpdates()
          // });
        })
        .receiptUpdated((receipt) => {
          this.logger.debug(
            "receiptUpdated: " +
              receipt.platform +
              " for products: " +
              receipt.transactions
                .map((t) => t.products.map((p) => p.id).join(","))
                .join(";")
          );
          // this.state.set({
          //   transactions: this.store.localTransactions,
          //   ...this.stateUpdates()
          // });
        })
        .approved((transaction) => {
          this.logger.debug(
            "approved: " +
              transaction.transactionId +
              " for product: " +
              transaction.products.map((p) => p.id).join(",")
          );
          this.logger.debug(new Error().stack);
          // this.verifyInAppWebhook({ token: transaction.token, ...transaction });
          // if (this.state.isProcessingOrder && !this.state.isVerifying) {
          //   this.setPendingWebhook();
          // }
          // this.state.set({
          //   isVerifying: true,
          //   ...this.stateUpdates()
          // });
          transaction.verify();
        })
        .verified((receipt) => {
          this.logger.debug(
            "verified: " +
              receipt.id +
              " for products: " +
              receipt.collection.map((p) => p.id).join(",")
          );
          // this.state.set({
          //   purchases: this.store.verifiedPurchases,
          //   isVerifying: false,
          //   ...this.stateUpdates()
          // });
          console.log(this.store.verifiedPurchases, "verifiedPurchases");
          receipt.finish();
          // this.verifyInAppWebhook({ token: receipt.token, receipt });
          this.verifiedCallback.forEach((callback) => callback());
        })
        .unverified((unverified) => {
          this.logger.debug("unverified");
          // this.state.set({
          //   isProcessingOrder: false,
          //   isVerifying: false,
          //   ...this.stateUpdates()
          // });
        })
        .finished((transaction) => {
          this.logger.debug("finished");
          // this.state.set({
          //   isProcessingOrder: false,
          //   ...this.stateUpdates()
          // });
        });

      // Show errors for 10 seconds.
      this.store.error((error) => {
        this.logger.debug("error: " + error.code + ": " + error.message);
        if (error.code === CdvPurchase.ErrorCode.PAYMENT_CANCELLED) {
          console.log("The user cancelled the purchase flow.");
          return;
        }
        setTimeout(() => {}, 10000);
      });
    },

    verifyInAppWebhook(data = {}) {
      this.logger.debug("setPendingWebhook");
      const username = window.Auth?.currentUser?.id;
      if (!username) {
        console.error("Cannot initiate wait: username is undefined");
        return;
      }

      CdvPurchase.Utils.ajax(this.store.log, {
        url: endpoint(`/webhooks/inappandroid/verify`),
        method: "POST",
        data: { username, ...data },
        success: (body) => {
          this.logger.debug("setPendingWebhook: success");
        },
        error: (statusCode, statusText) => {
          this.logger.debug(
            "setPendingWebhook: error: " + statusCode + " " + statusText
          );
        },
      });
    },

    async subscribe(platform, productId, offerId) {
      this.isThisOwned = false;
      this.logger.debug(`subscribe: ${platform} ${productId} ${offerId}`);

      try {
        // fire the native purchase flow, await its resolution
        const error = await this.store
          .get(productId, platform)
          ?.getOffer(offerId)
          ?.order();

        // if the plugin treated this as an error (including cancellation), throw
        if (error) {
          // optionally special-case cancellation
          if (error.code === CdvPurchase.ErrorCode.PAYMENT_CANCELLED) {
            throw new Error("User cancelled the purchase");
          }
          throw error;
        }

        return true;
      } catch (err) {
        console.error("Subscription flow failed:", err);
        // re-throw so the caller’s `await subscribe()` sees it
        throw err;
      }
    },

    hasActiveSubscription(productId) {
      return this.store.owned(productId);
    },

    update() {
      this.logger.debug("update");
      // this.state.set({ isRefreshing: true });
      this.store.update().then(() => {
        //   this.state.set({ isRefreshing: false });
      });
    },

    restorePurchases() {
      this.logger.debug("restorePurchases");
      // this.state.set({ isRefreshing: true });
      this.store.restorePurchases().then(() => {
        //   this.state.set({ isRefreshing: false });
      });
    },

    // called when a receipt has been verified with the server.
    verifiedCallback: [],
    onVerified(callback) {
      this.logger.debug("register onVerified handler");
      this.verifiedCallback.push(callback);
    },
  };
  inAppSubscriptionService.initialize();
  window.inAppSubscriptionService = inAppSubscriptionService;
});

const Premium = {
  // State
  selectedPlan: "monthly",
  paymentProcessing: false,
  elements: {},
  isUserPremium: false,
  product: null,

  paymentConfig: {
    yearly: {
      amount: 9500, // Amount in kobo (2.7 NGN)
      currency: "NGN",
      plan: "yearly",
      code: "PLN_9hbmrrqnh0k5x7g", // Paystack plan code
    },
    monthly: {
      amount: 1500, // Amount in kobo (300 NGN)
      currency: "NGN",
      plan: "monthly",
      code: "PLN_t5ho1ihopwjwlsb", // Paystack plan code
    },
    weekly: {
      amount: 500, // Amount in kobo (5 NGN)
      currency: "NGN",
      plan: "weekly",
      code: "PLN_xs4vnryqf9dbr6k", // Paystack plan code
    },
  },

  initialize() {
    this.container = document.querySelector(".premium-container");
    this.elements = {
      closeButton: this.container.querySelector(".close-button"),
      pricingCards: this.container.querySelectorAll(".pricing-card"),
      trialButton: this.container.querySelector(".trial-button"),
      container: this.container,
    };
    this.attachEventListeners();
    this.applyPremiumRestrictions(document);
    // Set initial button text based on default plan (monthly)
    this.updateButtonState("SUBSCRIBE");
  },

  attachEventListeners() {
    this.elements.closeButton.addEventListener("click", () =>
      this.handleClose()
    );
    this.elements.pricingCards.forEach((card) => {
      card.addEventListener("click", () => this.handlePlanSelection(card));
    });
    this.elements.trialButton.addEventListener("click", () =>
      this.handleSubscription()
    );
  },
  showPremiumContainer() {
    if (this.isUserPremium) return;

    this.container.style.display = "block";

    // Add a new history entry for the premium state
    history.pushState({ premium: true }, "", "");

    // Handle back button
    const handleBackButton = (e) => {
      if (Premium.isModalOpened()) {
        this.handleClose(); // Close the premium container
        window.removeEventListener("popstate", handleBackButton); // Remove listener after execution
        document.removeEventListener("backbutton", handleBackButton);
      }
    };

    window.addEventListener("popstate", handleBackButton);
    document.addEventListener("backbutton", handleBackButton, false);
  },

  handleClose() {
    this.container.style.display = "none";
  },

  handlePlanSelection(selectedCard) {
    this.elements.pricingCards.forEach((card) =>
      card.classList.remove("selected")
    );
    selectedCard.classList.add("selected");
    this.selectedPlan = selectedCard.dataset.plan;

    // Update button text
    if (this.selectedPlan === "yearly") {
      this.updateButtonState("START FREE TRIAL");
    } else {
      this.updateButtonState("SUBSCRIBE");
    }
  },

  isModalOpened() {
    return this.container.style.display == "block" ? true : false;
  },

  async handleSubscription() {
    if (this.paymentProcessing) return;

    try {
      if (window.Auth.currentUser == null) {
        window.Auth.requestLogin();
        return;
      }

      if (this.isUserPremium) return;

      this.paymentProcessing = true;
      this.updateButtonState("Processing...");

      const WESTAFRICA = ["NG", "NE"];
      if (WESTAFRICA.includes(window.Auth.currentUser?.info?.country)) {
        //CREATE YOUR OWN BLANK TEMPLATE
        const choosePaymentsChannel = new ActionModal({
          modalId: "choosePaymentsChannelModal",
          triggerSelector: null,
          options: [
            {
              id: "googlepay",
              label: "Google Pay",
            },
            // {
            //     id: 'landscapeOption',
            //     label: 'Landscape',
            //     callback: () => createTemplate('landscape')
            // },
            {
              id: "paystack",
              label: "Paystack",
            },
          ],
          note: "Select a payment option to continue with your premium plan. You can change this later in your settings.",
          title: "Choose Payment Method",
          asyncWait: true,
        });

        const selectedOption = await choosePaymentsChannel.openModal();

        if (selectedOption == null)
          throw { message: "Request cancelled by user!" };

        //WEST AFRICAN SHOULD CONTINUE WITH PAYSTACK
        if (selectedOption == "paystack") {
          const paymentData = await this.initializePayment();
          this.handlePaystackPayment(paymentData);
          return;
        }
      }

      // if (typeof cordova == "undefined") {
      //   const paymentData = await this.initializePayment();
      //   this.handlePaystackPayment(paymentData);
      //   return;
      // }

      //CONTINUE WITH INAPPPURCHASE
      //GET OFFERS
      if (!window.cordova)
        throw { message: "Payment is not available now. Try again" };
      const offerPlans = window.inAppSubscriptionService.getOffers(
        window.cordova?.platformId || "android"
      );
      const offer = offerPlans[this.selectedPlan];
      const { platform, productId, offerId } = offer;

      const paymentData = await this.initializeInAppPurchase(
        platform,
        productId,
        offerId
      );
      if (!paymentData) throw paymentData;
      window.inAppSubscriptionService.restorePurchases();
      window.inAppSubscriptionService.update();

      if (paymentData?.isError) throw paymentData;

      this.showSuccessMessage();
      setTimeout(() => {
        this.handleClose();
      }, 2000);
    } catch (error) {
      this.showErrorMessage(
        error?.message || "Something went wrong! Try again"
      );
      this.paymentProcessing = false;
      this.updateButtonState("START FREE TRIAL");
    }
  },

  async initializePayment() {
    if (!this.selectedPlan) return;

    const payload = {
      plan: this.selectedPlan,
      amount: this.paymentConfig[this.selectedPlan].amount,
      currency: this.paymentConfig[this.selectedPlan].currency,
      code: this.paymentConfig[this.selectedPlan].code,
      email: window.Auth.currentUser?.email,
      userId: window.Auth.currentUser?.id,
    };

    const response = await fetch(`${env.app_url}/user/payment/initialize`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message);
    }

    return data;
  },

  async initializeInAppPurchase(platform, productId, offerId) {
    //SUBCRIBE WITH INAPPPURCHASE
    const inAppSubcribe = window.inAppSubscriptionService.subscribe(
      platform,
      productId,
      offerId
    );
    return inAppSubcribe;
  },

  async handlePaystackPayment(paymentData) {
    const handler = new PaystackPop();

    handler.authorizationUrl = paymentData.authorizationUrl;

    const callback = {
      onSuccess: (response) => {
        console.log("Payment successful:", response);
        this.verifyTransaction(response);
      },
      onError: (error) => {
        console.error("Payment error:", error);
        this.showErrorMessage(error);
      },
      onCancel: () => {
        console.log("Payment cancelled");
        this.showErrorMessage("Payment was cancelled");
      },
      onload: ({ id, customer, accessCode }) => {
        console.log("Payment loading...", id, customer, accessCode);
        this.paymentProcessing = true;
        this.updateButtonState("Processing...");
      },
    };

    await handler.resumeTransaction(paymentData.access_code, callback);

    // handlerData;
  },

  async verifyTransaction(payload) {
    try {
      const response = await fetch(
        `${env.app_url}/user/payment/verify_transaction`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (data.success && data.subscribed) {
        toast(data.message);
        await Premium.checkPremiumAccess();
        setTimeout(() => {
          this.handleClose();
          // window.AppNavigation.navigate("profile");
        }, 1000);
      } else {
        throw new Error("Payment verification failed");
      }
    } catch (error) {
      this.showErrorMessage(error.message);
    } finally {
      this.paymentProcessing = false;
      this.updateButtonState("START FREE TRIAL");
    }
  },

  updateButtonState(text) {
    this.elements.trialButton.disabled = this.paymentProcessing;
    this.elements.trialButton.textContent = text;
  },

  showSuccessMessage() {
    // const message = document.createElement("div");
    // message.className = "success-message";
    // message.textContent = "Successfully subscribed! Redirecting...";
    // this.elements.container.appendChild(message);
    this.elements.trialButton.disabled = true;
    this.elements.trialButton.textContent = "Subscribed";
    this.paymentProcessing = false;
  },

  showErrorMessage(error) {
    const message = document.createElement("div");
    message.className = "error-message";
    message.textContent = `${error}`;
    this.elements.container.appendChild(message);
    setTimeout(() => message.remove(), 5000);
    this.elements.trialButton.disabled = false;
    this.elements.trialButton.textContent = "START FREE TRIAL";
    this.paymentProcessing = false;
  },

  pendingAccessCheck: null,
  async checkPremiumAccess() {
    if (this.pendingAccessCheck) {
      return this.pendingAccessCheck;
    }

    this.pendingAccessCheck = (async () => {
      try {
        const response = await fetch(`${env.app_url}/user/subscription/access`, {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json();

        this.isUserPremium = data?.isActive;

        this.subscriptionData = data;

        if (data.isActive) this.handleClose();

        document.dispatchEvent(new CustomEvent("premiumAccess"), {
          detail: { isUserPremium: data.isActive },
        });

        return data?.isActive;
      } catch (error) {
        console.error("Premium access check failed:", error);
        return false;
      } finally {
        this.pendingAccessCheck = null;
      }
    })();

    return this.pendingAccessCheck;
  },
  async cancelUserSubscription() {
    try {
      const confirmCancel = await confirm(
        "Are you sure you want to cancel your subscription?"
      );
      if (!confirmCancel) return;

      const res = await fetch(`${env.app_url}/user/subscription/cancel`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();
      if (!data.success) {
        alert(data.message || "Cancellation failed");
        return;
      }

      await Premium.checkPremiumAccess();

      toast("Subscription cancelled successfully");
    } catch (error) {
      console.error("Cancellation error", error);
      alert("Something went wrong while cancelling your subscription");
    }
  },
  applyPremiumRestrictions(root = document) {
    const elements = [];
    if (!root) root = document;

    function findPremiumElements(node) {
      if (!node) return;

      // If it's a premium-required element
      elements.push(...Array.from(node.querySelectorAll(".premium-required")));
    }
    findPremiumElements(root);

    // Apply restriction and crown badge
    elements.forEach((el) => {
      if (!window.Premium?.isUserPremium) {
        // Avoid duplicate badge
        if (!el.querySelector(".premium-badge")) {
          const crown = document.createElement("i");
          crown.className = "fas fa-crown premium-badge";
          el.appendChild(crown);
        }

        // Disable interaction for non-premium users
        el.style.pointerEvents = "auto"; // needed for manual click blocking
        el.style.opacity = "0.7";
        el.style.cursor = "not-allowed";

        // Replace click behavior
        // el.addEventListener("click", (e) => {
        //   e.preventDefault();
        //   e.stopPropagation();
        //   toast("This is a premium feature. Upgrade to unlock.");
        //   window.Premium?.showPremiumContainer?.();
        // });
      } else {
        if (el.querySelector(".premium-badge"))
          el.querySelector(".premium-badge")?.remove();

        // Disable interaction for non-premium users
        el.style.pointerEvents = "auto"; // needed for manual click blocking
        el.style.opacity = "1";
        el.style.cursor = null;
      }
    });
  },
};
window.Premium = Premium;

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", async function () {
  Premium.initialize();
});

// Make methods globally available
window.showPremiumContainer = () => Premium.showPremiumContainer();
window.hidePremiumContainer = () => Premium.handleClose();
