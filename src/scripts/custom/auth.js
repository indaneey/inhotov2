import { alert, confirm, prompt, toast } from "./dialogs";

const validateInput = (input) => {
  //CHECK IF INPUT IS VALID AND IF INPUT DOES NOT HAVE A SCRIPT TAG
  input = input.trim();
  if (!input || input.includes("<script")) return false;
  return true;
};
const validateEmail = (email) => {
  //CHECK IF EMAIL IS VALID USING REGEX
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return false;
  return true;
};

const Auth = {
  isLoggedIn: false,
  currentUser: null,
  login: async (email, password) => {
    //CHECK IF EMAIL AND PASSWORD ARE VALID
    if (!validateEmail(email))
      return { success: false, message: "Invalid email" };
    if (!validateInput(password))
      return { success: false, message: "Invalid password" };

    //AUTHENTICATE USER FROM SERVER
    const response = await fetch(`${env.app_url}/user/login`, {
      method: "POST",
      credentials: "include", // Don't forget to specify this if you need cookies
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (data.success) {
      Auth.isLoggedIn = true;

      // alert(data.message || 'Login successful', ()=>{}, "Login", "Continue")
      toast(data.message || "Login successful");

      Auth.currentUser = data.user;

      //CHECK IS USER IS PREMIUM
      // await window.Premium.checkPremiumAccess();

      // Dispatch logout event
      document.dispatchEvent(new CustomEvent("userLoggedIn"));




      // Seed Premium module
      if (window.Premium && data.subscription) {
        window.Premium.isUserPremium = data.subscription.isActive;
        window.Premium.subscriptionData = data.subscription;
        
        document.dispatchEvent(new CustomEvent("premiumAccess"), {
          detail: { isUserPremium: data.subscription.isActive },
        });
      }

      return data;
    }
    Auth.isLoggedIn = false;
    return data;
  },
  signup: async (
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
    country
  ) => {
    //CHECK IF INPUTS ARE VALID
    if (!validateInput(firstName))
      return { success: false, message: "Invalid first name" };
    if (!validateInput(lastName))
      return { success: false, message: "Invalid last name" };
    if (!validateEmail(email))
      return { success: false, message: "Invalid email" };
    if (!validateInput(password))
      return { success: false, message: "Invalid password" };
    if (!validateInput(confirmPassword))
      return { success: false, message: "Invalid confirm password" };

    //CREATE A REQUEST TO SIGNUP USER FROM SERVER
    const response = await fetch(`${env.app_url}/user/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        firstname: firstName,
        lastname: lastName,
        email,
        password,
        confirm_password: confirmPassword,
        country,
      }),
    });
    const data = await response.json();
    if (data.success) {
      Auth.isLoggedIn = true;

      // alert(data.message || 'Account created successfully', ()=>{}, "Register", "Continue")
      toast(data.message || "Account created successfully");

      return data;
    }
    Auth.isLoggedIn = false;

    document.dispatchEvent(new CustomEvent("userLoggedIn"));

    return data;
  },
  logout: async function () {
    try {
      const response = await fetch(`${env.app_url}/user/logout`, {
        method: "GET",
        credentials: "include",
        headers: {
          "x-app": 'mobile'
        },
      });
      const data = await response.json();
      if (data.success) {
        // Clear user data
        this.currentUser = null;
        this.isLoggedIn = false;

        // Navigate to homepage
        window.AppNavigation.navigate("homepage");

        // Dispatch logout event
        document.dispatchEvent(new CustomEvent("userLoggedOut"));

        //ALERT USER
        // alert(data.message)
        toast(data.message);
        window.Premium.isUserPremium = false;
      } else {
        console.error("Logout failed:", await response.text());
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  },
  updateUser: async (userData) => {
    const response = await fetch(`${env.app_url}/user/update`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });
    const data = await response.json();
    if (data.success) {
      Auth.refresh(true);
      return data;
    }
    return data;
  },
  requestLogin: async (email, password) => {
    //CHECK IF USER IS LOGGED IN
    if (Auth.isLoggedIn) return;

    //CHECK IF LOGIN MODAL IS ALREADY OPEN
    if (document.querySelector(".login-modal")) return;

    //CHECK IF SIGNUP MODAL IS ALREADY OPEN
    if (document.querySelector(".signup-modal")) return;

    //REDRESH SESSION
    // try {
    //     //CHECK IF COOKIE IS SET

    //     const data = await Auth.refresh(true)
    //     if(data.success) return
    // } catch (error) {
    //     console.error(error)
    // }

    const loginModal = document.createElement("div");
    loginModal.classList.add("login-modal");
    loginModal.innerHTML = `
            <div class="login-modal-content">
                <div class="modal-header">
                    <h1>Welcome Back</h1>
                    <button class="close-button">&times;</button>
                </div>
                <form class="login-form">
                    <div class="form-group">
                        <input type="email" placeholder="Email" id="email" required>
                    </div>
                    <div class="form-group">
                        <input type="password" placeholder="Password" id="password" required>
                    </div>
                    <div class="form-group forgot-password-link">
                        <a href="#" class="forgot-password">Forgot password?</a>
                    </div>
                    <button type="submit" id="login-button">Sign In</button>
                </form>
                <div class="modal-footer">
                    <p>Don't have an account? <a href="#" class="switch-to-signup">Sign up</a></p>
                </div>
            </div>
        `;
    document.body.appendChild(loginModal);

    // Add event listener for forgot password
    loginModal
      .querySelector(".forgot-password")
      .addEventListener("click", (e) => {
        e.preventDefault();
        loginModal.remove();
        Auth.requestPasswordReset();
      });

    // Add event listener for switching to signup
    loginModal
      .querySelector(".switch-to-signup")
      .addEventListener("click", (e) => {
        e.preventDefault();
        loginModal.remove();
        Auth.requestSignup();
      });

    // Prevent form submission and handle login
    loginModal
      .querySelector(".login-form")
      .addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = loginModal.querySelector("#login-button");
        submitBtn.classList.add("loading");

        const email = loginModal.querySelector("#email").value;
        const password = loginModal.querySelector("#password").value;

        try {
          const data = await Auth.login(email, password);
          if (!data.success) {
            alert(data.message);
            submitBtn.classList.remove("loading");
            return;
          }

          Auth.currentUser = data.user;

          //CHECK USER PREMIUM
          // await window.Premium.checkPremiumAccess();

          loginModal.remove();
          window.AppNavigation.handleProfilePage({
            ...data.user,
            tab: "subscription",
          });
        } catch (error) {
          console.error(error);
          alert("An error occurred during login");
          submitBtn.classList.remove("loading");
        }
      });

    //ADD EVENT LISTENER TO CLOSE LOGIN MODAL
    loginModal.querySelector(".close-button").addEventListener("click", () => {
      loginModal.remove();
    });
  },
  requestSignup: async (email, password) => {
    //CHECK IF SIGNUP MODAL IS ALREADY OPEN
    if (document.querySelector(".signup-modal")) return;

    //CHECK IF LOGIN MODAL IS ALREADY OPEN
    if (document.querySelector(".login-modal")) return;

    const signupModal = document.createElement("div");
    signupModal.classList.add("signup-modal");
    signupModal.innerHTML = `
            <div class="signup-modal-content">
                <div class="modal-header">
                    <h1>Create Account</h1>
                    <button class="close-button">&times;</button>
                </div>
                <form class="signup-form">
                    <div class="form-group">
                        <input type="text" placeholder="First Name" id="first-name" required>
                    </div>
                    <div class="form-group">
                        <input type="text" placeholder="Last Name" id="last-name" required>
                    </div>
                    <div class="form-group">
                        <input type="email" placeholder="Email" id="email" required>
                    </div>
                    <div class="form-group">
                        <input type="password" placeholder="Password" id="password" required>
                    </div>
                    <div class="form-group">
                        <input type="password" placeholder="Confirm Password" id="confirm-password" required>
                    </div>
                    <div class="form-group">
                  <select id="country" name="country" placeholder="Country" required>
                    <option value="" disabled selected>Select your country</option>
    <!-- Top West African countries -->
    <option value="NG">Nigeria</option>
        <option value="NE">Niger</option>

    <option value="GH">Ghana</option>
    <option value="SN">Senegal</option>
    <option value="CI">Côte d’Ivoire</option>
    <option value="SL">Sierra Leone</option>
    <!-- Global “top” countries -->
    <option value="US">United States</option>
    <option value="GB">United Kingdom</option>
    <option value="CA">Canada</option>
    <!-- All other countries -->
    <option value="AF">Afghanistan</option>
    <option value="AL">Albania</option>
    <option value="DZ">Algeria</option>
    <option value="AS">American Samoa</option>
    <option value="AD">Andorra</option>
    <option value="AO">Angola</option>
    <option value="AI">Anguilla</option>
    <option value="AQ">Antarctica</option>
    <option value="AG">Antigua and Barbuda</option>
    <option value="AR">Argentina</option>
    <option value="AM">Armenia</option>
    <option value="AW">Aruba</option>
    <option value="AT">Austria</option>
    <option value="AZ">Azerbaijan</option>
    <option value="BS">Bahamas</option>
    <option value="BH">Bahrain</option>
    <option value="BD">Bangladesh</option>
    <option value="BB">Barbados</option>
    <option value="BY">Belarus</option>
    <option value="BE">Belgium</option>
    <option value="BZ">Belize</option>
    <option value="BJ">Benin</option>
    <option value="BM">Bermuda</option>
    <option value="BT">Bhutan</option>
    <option value="BO">Bolivia</option>
    <option value="BA">Bosnia and Herzegovina</option>
    <option value="BW">Botswana</option>
    <option value="BR">Brazil</option>
    <option value="IO">British Indian Ocean Territory</option>
    <option value="VG">British Virgin Islands</option>
    <option value="BN">Brunei</option>
    <option value="BG">Bulgaria</option>
    <option value="BF">Burkina Faso</option>
    <option value="BI">Burundi</option>
    <option value="KH">Cambodia</option>
    <option value="CM">Cameroon</option>
    <option value="CV">Cape Verde</option>
    <option value="KY">Cayman Islands</option>
    <option value="CF">Central African Republic</option>
    <option value="TD">Chad</option>
    <option value="CL">Chile</option>
    <option value="CN">China</option>
    <option value="CX">Christmas Island</option>
    <option value="CC">Cocos (Keeling) Islands</option>
    <option value="CO">Colombia</option>
    <option value="KM">Comoros</option>
    <option value="CG">Congo – Brazzaville</option>
    <option value="CD">Congo – Kinshasa</option>
    <option value="CK">Cook Islands</option>
    <option value="CR">Costa Rica</option>
    <option value="HR">Croatia</option>
    <option value="CU">Cuba</option>
    <option value="CW">Curaçao</option>
    <option value="CY">Cyprus</option>
    <option value="CZ">Czechia</option>
    <option value="DK">Denmark</option>
    <option value="DJ">Djibouti</option>
    <option value="DM">Dominica</option>
    <option value="DO">Dominican Republic</option>
    <option value="EC">Ecuador</option>
    <option value="EG">Egypt</option>
    <option value="SV">El Salvador</option>
    <option value="GQ">Equatorial Guinea</option>
    <option value="ER">Eritrea</option>
    <option value="EE">Estonia</option>
    <option value="SZ">Eswatini</option>
    <option value="ET">Ethiopia</option>
    <option value="FK">Falkland Islands</option>
    <option value="FO">Faroe Islands</option>
    <option value="FJ">Fiji</option>
    <option value="FI">Finland</option>
    <option value="FR">France</option>
    <option value="GF">French Guiana</option>
    <option value="PF">French Polynesia</option>
    <option value="GA">Gabon</option>
    <option value="GM">Gambia</option>
    <option value="GE">Georgia</option>
    <option value="DE">Germany</option>
    <option value="GI">Gibraltar</option>
    <option value="GR">Greece</option>
    <option value="GL">Greenland</option>
    <option value="GD">Grenada</option>
    <option value="GP">Guadeloupe</option>
    <option value="GU">Guam</option>
    <option value="GT">Guatemala</option>
    <option value="GG">Guernsey</option>
    <option value="GN">Guinea</option>
    <option value="GW">Guinea-Bissau</option>
    <option value="GY">Guyana</option>
    <option value="HT">Haiti</option>
    <option value="HN">Honduras</option>
    <option value="HK">Hong Kong SAR</option>
    <option value="HU">Hungary</option>
    <option value="IS">Iceland</option>
    <option value="IN">India</option>
    <option value="ID">Indonesia</option>
    <option value="IR">Iran</option>
    <option value="IQ">Iraq</option>
    <option value="IE">Ireland</option>
    <option value="IM">Isle of Man</option>
    <option value="IL">Israel</option>
    <option value="IT">Italy</option>
    <option value="JM">Jamaica</option>
    <option value="JP">Japan</option>
    <option value="JE">Jersey</option>
    <option value="JO">Jordan</option>
    <option value="KZ">Kazakhstan</option>
    <option value="KE">Kenya</option>
    <option value="KI">Kiribati</option>
    <option value="XK">Kosovo</option>
    <option value="KW">Kuwait</option>
    <option value="KG">Kyrgyzstan</option>
    <option value="LA">Laos</option>
    <option value="LV">Latvia</option>
    <option value="LB">Lebanon</option>
    <option value="LS">Lesotho</option>
    <option value="LR">Liberia</option>
    <option value="LY">Libya</option>
    <option value="LI">Liechtenstein</option>
    <option value="LT">Lithuania</option>
    <option value="LU">Luxembourg</option>
    <option value="MO">Macau SAR</option>
    <option value="MK">North Macedonia</option>
    <option value="MG">Madagascar</option>
    <option value="MW">Malawi</option>
    <option value="MY">Malaysia</option>
    <option value="MV">Maldives</option>
    <option value="ML">Mali</option>
    <option value="MT">Malta</option>
    <option value="MH">Marshall Islands</option>
    <option value="MQ">Martinique</option>
    <option value="MR">Mauritania</option>
    <option value="MU">Mauritius</option>
    <option value="YT">Mayotte</option>
    <option value="MX">Mexico</option>
    <option value="FM">Micronesia</option>
    <option value="MD">Moldova</option>
    <option value="MC">Monaco</option>
    <option value="MN">Mongolia</option>
    <option value="ME">Montenegro</option>
    <option value="MS">Montserrat</option>
    <option value="MA">Morocco</option>
    <option value="MZ">Mozambique</option>
    <option value="MM">Myanmar (Burma)</option>
    <option value="NA">Namibia</option>
    <option value="NR">Nauru</option>
    <option value="NP">Nepal</option>
    <option value="NL">Netherlands</option>
    <option value="NC">New Caledonia</option>
    <option value="NZ">New Zealand</option>
    <option value="NI">Nicaragua</option>
    <option value="NU">Niue</option>
    <option value="NF">Norfolk Island</option>
    <option value="KP">North Korea</option>
    <option value="MP">Northern Mariana Islands</option>
    <option value="NO">Norway</option>
    <option value="OM">Oman</option>
    <option value="PK">Pakistan</option>
    <option value="PW">Palau</option>
    <option value="PS">Palestinian Territories</option>
    <option value="PA">Panama</option>
    <option value="PG">Papua New Guinea</option>
    <option value="PY">Paraguay</option>
    <option value="PE">Peru</option>
    <option value="PH">Philippines</option>
    <option value="PN">Pitcairn Islands</option>
    <option value="PL">Poland</option>
    <option value="PT">Portugal</option>
    <option value="PR">Puerto Rico</option>
    <option value="QA">Qatar</option>
    <option value="RE">Réunion</option>
    <option value="RO">Romania</option>
    <option value="RU">Russia</option>
    <option value="RW">Rwanda</option>
    <option value="WS">Samoa</option>
    <option value="SM">San Marino</option>
    <option value="ST">São Tomé &amp; Príncipe</option>
    <option value="SA">Saudi Arabia</option>
    <option value="RS">Serbia</option>
    <option value="SC">Seychelles</option>
    <option value="SG">Singapore</option>
    <option value="SK">Slovakia</option>
    <option value="SI">Slovenia</option>
    <option value="SB">Solomon Islands</option>
    <option value="SO">Somalia</option>
    <option value="KR">South Korea</option>
    <option value="SS">South Sudan</option>
    <option value="ES">Spain</option>
    <option value="LK">Sri Lanka</option>
    <option value="BL">St. Barthélemy</option>
    <option value="SH">St. Helena</option>
    <option value="KN">St. Kitts &amp; Nevis</option>
    <option value="LC">St. Lucia</option>
    <option value="MF">St. Martin</option>
    <option value="PM">St. Pierre &amp; Miquelon</option>
    <option value="VC">St. Vincent &amp; Grenadines</option>
    <option value="SD">Sudan</option>
    <option value="SR">Suriname</option>
    <option value="SE">Sweden</option>
    <option value="CH">Switzerland</option>
    <option value="SY">Syria</option>
    <option value="TW">Taiwan</option>
    <option value="TJ">Tajikistan</option>
    <option value="TZ">Tanzania</option>
    <option value="TH">Thailand</option>
    <option value="TL">Timor-Leste</option>
    <option value="TG">Togo</option>
    <option value="TK">Tokelau</option>
    <option value="TO">Tonga</option>
    <option value="TT">Trinidad &amp; Tobago</option>
    <option value="TN">Tunisia</option>
    <option value="TR">Turkey</option>
    <option value="TM">Turkmenistan</option>
    <option value="TC">Turks &amp; Caicos Islands</option>
    <option value="TV">Tuvalu</option>
    <option value="UG">Uganda</option>
    <option value="UA">Ukraine</option>
    <option value="AE">United Arab Emirates</option>
    <option value="UY">Uruguay</option>
    <option value="UZ">Uzbekistan</option>
    <option value="VU">Vanuatu</option>
    <option value="VA">Vatican City</option>
    <option value="VE">Venezuela</option>
    <option value="VN">Vietnam</option>
    <option value="WF">Wallis &amp; Futuna</option>
    <option value="EH">Western Sahara</option>
    <option value="YE">Yemen</option>
    <option value="ZM">Zambia</option>
    <option value="ZW">Zimbabwe</option>
                  </select>
                </div>

                    <button type="submit" id="signup-button">Create Account</button>
                </form>
                <div class="modal-footer">
                    <p>Already have an account? <a href="#" class="switch-to-login">Sign in</a></p>
                </div>
            </div>
        `;
    document.body.appendChild(signupModal);

    // Add event listener for switching to login
    signupModal
      .querySelector(".switch-to-login")
      .addEventListener("click", (e) => {
        e.preventDefault();
        signupModal.remove();
        Auth.requestLogin();
      });

    // Prevent form submission and handle signup
    signupModal
      .querySelector(".signup-form")
      .addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = signupModal.querySelector("#signup-button");
        submitBtn.classList.add("loading");

        const firstName = signupModal.querySelector("#first-name").value;
        const lastName = signupModal.querySelector("#last-name").value;
        const email = signupModal.querySelector("#email").value;
        const password = signupModal.querySelector("#password").value;
        const confirmPassword =
          signupModal.querySelector("#confirm-password").value;
        const country = signupModal.querySelector("#country").value;

        try {
          const data = await Auth.signup(
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
            country
          );
          if (!data.success) {
            alert(data.message);
            submitBtn.classList.remove("loading");
            return;
          }

          Auth.currentUser = data.user;

          signupModal.remove();
          window.AppNavigation.handleProfilePage({
            ...data,
            tab: "favorites",
          });
        } catch (error) {
          console.error(error);
          alert("An error occurred during signup");
          submitBtn.classList.remove("loading");
        }
      });

    //ADD EVENT LISTENER TO CLOSE SIGNUP MODAL
    signupModal.querySelector(".close-button").addEventListener("click", () => {
      signupModal.remove();
    });
  },
  refresh: async (updateProfile = false) => {
    try {
      // Use the consolidated /init endpoint instead of multiple calls
      const response = await fetch(`${env.app_url}/user/init`, {
        method: "GET",
        credentials: "include",
        headers: {
          "x-app": 'mobile'
        },
      });
      const data = await response.json();
      
      if (data.success) {
        Auth.isLoggedIn = true;
        Auth.currentUser = data.user;

        if (updateProfile) {
          window.AppNavigation.handleProfilePage({
            tab: "subscription",
            ...data.user,
          });
        }
        
        // Seed Premium module
        if (window.Premium && data.subscription) {
          window.Premium.isUserPremium = data.subscription.isActive;
          window.Premium.subscriptionData = data.subscription;
          
          document.dispatchEvent(new CustomEvent("premiumAccess"), {
            detail: { isUserPremium: data.subscription.isActive },
          });
        }

        // Seed Notifications
        if (window.NotificationManager && data.notifications) {
          window.NotificationManager.seedNotifications(data.notifications);
        }

        document.dispatchEvent(new CustomEvent("userLoggedIn"));
        return data;
      } else {
        console.warn("Auth.refresh failed:", data.message || "Unknown error");
        Auth.isLoggedIn = false;
        return data;
      }
    } catch (error) {
      // Don't change login state on network errors - preserve existing state
      return { success: false, message: error.message };
    }
  },

  // Request password reset - shows email input modal
  requestPasswordReset: async () => {
    // Remove any existing modals
    document.querySelector(".password-reset-modal")?.remove();
    document.querySelector(".login-modal")?.remove();
    
    const resetModal = document.createElement("div");
    resetModal.classList.add("password-reset-modal");
    resetModal.innerHTML = `
      <div class="password-reset-modal-content">
        <div class="modal-header">
          <h1>Reset Password</h1>
          <button class="close-button">&times;</button>
        </div>
        <p style="color: #666; margin-bottom: 20px;">Enter your email address and we'll send you a link to reset your password.</p>
        <form class="reset-form">
          <div class="form-group">
            <input type="email" placeholder="Email" id="reset-email" required>
          </div>
          <button type="submit" id="reset-button">Send Reset Link</button>
        </form>
        <div class="modal-footer">
          <p>Remember your password? <a href="#" class="back-to-login">Sign in</a></p>
        </div>
      </div>
    `;
    document.body.appendChild(resetModal);
    
    // Back to login
    resetModal.querySelector(".back-to-login").addEventListener("click", (e) => {
      e.preventDefault();
      resetModal.remove();
      Auth.requestLogin();
    });
    
    // Close button
    resetModal.querySelector(".close-button").addEventListener("click", () => {
      resetModal.remove();
    });
    
    // Form submission
    resetModal.querySelector(".reset-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = resetModal.querySelector("#reset-button");
      submitBtn.classList.add("loading");
      submitBtn.disabled = true;
      
      const email = resetModal.querySelector("#reset-email").value;
      
      try {
        const response = await fetch(`${env.app_url}/user/password-reset/request`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const data = await response.json();
        
        if (data.success) {
          resetModal.remove();
          alert("Check your email for reset instructions", () => {
            Auth.showPasswordResetConfirm();
          }, "Email Sent", "I have the code");
        } else {
          alert(data.message || "Failed to send reset email");
          submitBtn.classList.remove("loading");
          submitBtn.disabled = false;
        }
      } catch (error) {
        console.error(error);
        alert("An error occurred. Please try again.");
        submitBtn.classList.remove("loading");
        submitBtn.disabled = false;
      }
    });
  },

  // Show password reset confirm modal (with token and new password)
  showPasswordResetConfirm: async () => {
    document.querySelector(".password-confirm-modal")?.remove();
    
    const confirmModal = document.createElement("div");
    confirmModal.classList.add("password-confirm-modal");
    confirmModal.innerHTML = `
      <div class="password-confirm-modal-content">
        <div class="modal-header">
          <h1>Set New Password</h1>
          <button class="close-button">&times;</button>
        </div>
        <p style="color: #666; margin-bottom: 20px;">Paste the reset code from your email and enter a new password.</p>
        <form class="confirm-form">
          <div class="form-group">
            <input type="text" placeholder="Reset Code from Email" id="reset-token" required>
          </div>
          <div class="form-group">
            <input type="password" placeholder="New Password" id="new-password" required minlength="6">
          </div>
          <div class="form-group">
            <input type="password" placeholder="Confirm New Password" id="confirm-new-password" required minlength="6">
          </div>
          <button type="submit" id="confirm-button">Reset Password</button>
        </form>
        <div class="modal-footer">
          <p><a href="#" class="back-to-login">Back to Sign in</a></p>
        </div>
      </div>
    `;
    document.body.appendChild(confirmModal);
    
    // Back to login
    confirmModal.querySelector(".back-to-login").addEventListener("click", (e) => {
      e.preventDefault();
      confirmModal.remove();
      Auth.requestLogin();
    });
    
    // Close button
    confirmModal.querySelector(".close-button").addEventListener("click", () => {
      confirmModal.remove();
    });
    
    // Form submission
    confirmModal.querySelector(".confirm-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = confirmModal.querySelector("#confirm-button");
      submitBtn.classList.add("loading");
      submitBtn.disabled = true;
      
      const token = confirmModal.querySelector("#reset-token").value.trim();
      const newPassword = confirmModal.querySelector("#new-password").value;
      const confirmPassword = confirmModal.querySelector("#confirm-new-password").value;
      
      if (newPassword !== confirmPassword) {
        alert("Passwords do not match");
        submitBtn.classList.remove("loading");
        submitBtn.disabled = false;
        return;
      }
      
      if (newPassword.length < 6) {
        alert("Password must be at least 6 characters");
        submitBtn.classList.remove("loading");
        submitBtn.disabled = false;
        return;
      }
      
      try {
        const response = await fetch(`${env.app_url}/user/password-reset/confirm`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, password: newPassword })
        });
        const data = await response.json();
        
        if (data.success) {
          confirmModal.remove();
          toast("Password reset successfully!");
          Auth.requestLogin();
        } else {
          alert(data.message || "Failed to reset password");
          submitBtn.classList.remove("loading");
          submitBtn.disabled = false;
        }
      } catch (error) {
        console.error(error);
        alert("An error occurred. Please try again.");
        submitBtn.classList.remove("loading");
        submitBtn.disabled = false;
      }
    });
  }
};

window.Auth = Auth;
(async () => {
  try {
    const data = await Auth.refresh(true);
    if (!data.success) {
      console.warn("Session refresh failed on startup:", data.message);
    }
  } catch (error) {
    console.error("Startup session refresh error:", error);
  }
})();
export { Auth };
