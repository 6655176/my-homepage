
// Firebaseの機能を読み込む
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    deleteUser
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    getFirestore,
    doc,
    getDoc,
    runTransaction,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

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
const db = getFirestore(app);

// HTMLの要素を取得
const loginArea = document.getElementById("loginArea");
const mypageArea = document.getElementById("mypageArea");

const loginScreen = document.getElementById("loginScreen");
const registerScreen = document.getElementById("registerScreen");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const registerButton = document.getElementById("registerButton");
const backToLoginButton = document.getElementById("backToLoginButton");
const logoutButton = document.getElementById("logoutButton");

const loginMessage = document.getElementById("loginMessage");

const userEmail = document.getElementById("userEmail");
const userName = document.getElementById("userName");
const userGender = document.getElementById("userGender");

// ログイン方法の切り替え要素
const emailTab = document.getElementById("emailTab");
const phoneTab = document.getElementById("phoneTab");

const emailLoginArea = document.getElementById("emailLoginArea");
const phoneLoginArea = document.getElementById("phoneLoginArea");

// パスワード表示・非表示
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

// 新規登録画面を表示
registerButton.addEventListener("click", function() {
    loginScreen.hidden = true;
    registerScreen.hidden = false;
    loginMessage.textContent = "";
});

// ログイン画面に戻る
backToLoginButton.addEventListener("click", function() {
    registerScreen.hidden = true;
    loginScreen.hidden = false;
    loginMessage.textContent = "";
});

// 新規登録
registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const username = document.getElementById("registerUsername").value.trim();
    const gender = document.getElementById("registerGender").value;
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    let newUser = null;

    // ユーザー名を小文字にして重複確認用のIDを作成
    const usernameKey = encodeURIComponent(username.toLowerCase());

    const usernameRef = doc(db, "usernames", usernameKey);

    try {
        if (!username || !gender || !email || !password) {
            throw new Error("すべての項目を入力してください。");
        }

        if (username.length > 20) {
            throw new Error("ユーザー名は20文字以内にしてください。");
        }

        if (!["男性", "女性"].includes(gender)) {
            throw new Error("性別を選択してください。");
        }

        if (password.length < 6) {
            throw new Error("パスワードは6文字以上にしてください。");
        }

        loginMessage.textContent = "登録しています...";

        // Firebase Authenticationに登録
        const result = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        newUser = result.user;

        // ユーザー名とプロフィールをまとめて保存
        await runTransaction(db, async function(transaction) {

            const usernameSnapshot = await transaction.get(usernameRef);

            if (usernameSnapshot.exists()) {
                throw new Error("このユーザー名は既に使用されています。");
            }

            const userRef = doc(db, "users", newUser.uid);

            // ユーザー名を予約
            transaction.set(usernameRef, {
                uid: newUser.uid,
                username: username,
                createdAt: serverTimestamp()
            });

            // プロフィールを保存
            transaction.set(userRef, {
                username: username,
                usernameKey: usernameKey,
                gender: gender,
                createdAt: serverTimestamp()
            });
        });

        loginMessage.textContent = "新規登録に成功しました！";

        registerForm.reset();

    } catch (error) {

        console.error("登録エラー:", error);

        // 登録に失敗した場合はAuthアカウントを削除
        if (newUser) {
            try {
                await deleteUser(newUser);
            } catch (cleanupError) {
                console.error("アカウントの後片付けに失敗:", cleanupError);
            }
        }

        if (error.code === "auth/email-already-in-use") {
            loginMessage.textContent =
                "このメールアドレスは既に登録されています。";
        } else if (error.code === "auth/weak-password") {
            loginMessage.textContent =
                "パスワードは6文字以上にしてください。";
        } else if (error.code === "permission-denied") {
            loginMessage.textContent =
                "Firestoreのアクセス権限を確認してください。";
        } else {
            loginMessage.textContent = "登録エラー：" + error.message;
        }
    }
});

// ログイン
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        loginMessage.textContent = "";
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
onAuthStateChanged(auth, async function(user) {

    if (user) {

        // マイページを表示
        loginArea.hidden = true;
        mypageArea.hidden = false;

        userEmail.textContent = user.email || "メールアドレス未登録";

        try {
            // Firestoreからユーザー情報を取得
            const userRef = doc(db, "users", user.uid);
            const userSnapshot = await getDoc(userRef);

            if (userSnapshot.exists()) {
                const data = userSnapshot.data();

                userName.textContent = data.username || "未設定";
                userGender.textContent = data.gender || "未設定";
            } else {
                userName.textContent = "未設定";
                userGender.textContent = "未設定";
            }

        } catch (error) {
            console.error("ユーザー情報取得エラー:", error);
            userName.textContent = "取得できませんでした";
            userGender.textContent = "取得できませんでした";
        }

    } else {

        // ログアウト中ならログイン画面を表示
        loginArea.hidden = false;
        mypageArea.hidden = true;

        loginScreen.hidden = false;
        registerScreen.hidden = true;

        userEmail.textContent = "";
        userName.textContent = "";
        userGender.textContent = "";
        loginMessage.textContent = "";
    }
});
