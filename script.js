
// Firebaseの機能を読み込む
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Firebaseの設定
const firebaseConfig = {
    apiKey: "AIzaSyDFslLuMVaWbgm36KEroNO69gG8PRat-SI",
    authDomain: "my-homepage-459f7.firebaseapp.com",
    projectId: "my-homepage-459f7",
    storageBucket: "my-homepage-459f7.firebasestorage.app",
    messagingSenderId: "174599571048",
    appId: "1:174599571048:web:e711a8d504db444137dddd"
};

// Firebaseを初期化
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// HTMLの要素を取得
const loginArea = document.getElementById("loginArea");
const mypageArea = document.getElementById("mypageArea");

const loginForm = document.getElementById("loginForm");
const registerButton = document.getElementById("registerButton");
const logoutButton = document.getElementById("logoutButton");

const loginMessage = document.getElementById("loginMessage");
const userEmail = document.getElementById("userEmail");

// ログイン方法の切り替え要素
const emailTab = document.getElementById("emailTab");
const phoneTab = document.getElementById("phoneTab");

const emailLoginArea = document.getElementById("emailLoginArea");
const phoneLoginArea = document.getElementById("phoneLoginArea");

// パスワード表示・非表示の要素
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

// メールアドレス画面を表示
emailTab.addEventListener("click", function() {
    emailTab.classList.add("active");
    phoneTab.classList.remove("active");

    emailLoginArea.hidden = false;
    phoneLoginArea.hidden = true;

    loginMessage.textContent = "";
});

// 電話番号画面を表示
phoneTab.addEventListener("click", function() {
    phoneTab.classList.add("active");
    emailTab.classList.remove("active");

    phoneLoginArea.hidden = false;
    emailLoginArea.hidden = true;

    loginMessage.textContent = "";
});

// パスワードの表示・非表示
togglePassword.addEventListener("click", function() {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "🙈";
        togglePassword.setAttribute("aria-label", "パスワードを隠す");
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "👁";
        togglePassword.setAttribute("aria-label", "パスワードを表示");
    }
});

// 入力内容を取得
function getInputValues() {
    return {
        email: document.getElementById("email").value.trim(),
        password: passwordInput.value
    };
}

// 新規登録
registerButton.addEventListener("click", async function() {
    const { email, password } = getInputValues();

    try {
        await createUserWithEmailAndPassword(auth, email, password);
        loginMessage.textContent = "新規登録に成功しました！";
    } catch (error) {
        loginMessage.textContent = "登録エラー：" + error.message;
    }
});

// ログイン
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const { email, password } = getInputValues();

    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        loginMessage.textContent = "ログインエラー：" + error.message;
    }
});

// ログアウト
logoutButton.addEventListener("click", async function() {
    try {
        await signOut(auth);
    } catch (error) {
        loginMessage.textContent = "ログアウトエラー：" + error.message;
    }
});

// ログイン状態を監視
onAuthStateChanged(auth, function(user) {
    if (user) {
        // ログイン中ならマイページを表示
        loginArea.hidden = true;
        mypageArea.hidden = false;

        userEmail.textContent = user.email || "メールアドレス未登録";
    } else {
        // ログアウト中ならログイン画面を表示
        loginArea.hidden = false;
        mypageArea.hidden = true;

        userEmail.textContent = "";
        loginMessage.textContent = "";
    }
});
