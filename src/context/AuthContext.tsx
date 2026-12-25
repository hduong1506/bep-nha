import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  reauthenticateWithCredential,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type ConfirmationResult,
  type User
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { verifyAdminServerSide } from '@/services/adminService';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  adminRole: string | null;
  loading: boolean;
  loginUser: (email: string, password: string) => Promise<{ isAdmin: boolean }>;
  loginWithGoogle: () => Promise<{ isAdmin: boolean }>;
  sendPhoneOtp: (phone: string, containerId: string) => Promise<ConfirmationResult>;
  verifyPhoneOtp: (confirmation: ConfirmationResult, code: string) => Promise<{ isAdmin: boolean }>;
  registerCustomer: (name: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (displayName: string) => Promise<void>;
  changeUserPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  linkGoogleAccount: () => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseAuthError(err: unknown): Error {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return new Error('Email hoặc mật khẩu không chính xác.');
  }
  if (code === 'auth/email-already-in-use') {
    return new Error('Email này đã được đăng ký tài khoản.');
  }
  if (code === 'auth/weak-password') {
    return new Error('Mật khẩu cần tối thiểu 6 ký tự.');
  }
  if (code === 'auth/invalid-email') {
    return new Error('Địa chỉ email không hợp lệ.');
  }
  if (code === 'auth/too-many-requests') {
    return new Error('Bạn đã thử quá nhiều lần. Vui lòng chờ vài phút rồi thử lại.');
  }
  if (code === 'auth/popup-closed-by-user') {
    return new Error('Bạn đã đóng cửa sổ đăng nhập Google.');
  }
  if (code === 'auth/popup-blocked') {
    return new Error('Trình duyệt đã chặn cửa sổ bật lên (popup). Vui lòng cho phép popup và thử lại.');
  }
  if (code === 'auth/operation-not-allowed') {
    const rawMsg = (err as { message?: string })?.message || '';
    if (rawMsg.toLowerCase().includes('sms') || rawMsg.toLowerCase().includes('region')) {
      return new Error(
        'Firebase gói miễn phí (Spark) không cho gửi SMS thật tới Việt Nam (+84). Hãy dùng số điện thoại test trong Firebase Console hoặc đăng nhập bằng Google / Email.'
      );
    }
    return new Error(
      'Phương thức này bị giới hạn trên gói Firebase miễn phí (Spark) hoặc chưa bật trong Firebase Console → Authentication.'
    );
  }
  if (code === 'auth/invalid-phone-number') {
    return new Error('Số điện thoại không đúng định dạng Việt Nam (ví dụ: 09xxxxxxxx).');
  }
  if (code === 'auth/invalid-verification-code') {
    return new Error('Mã OTP không chính xác. Vui lòng kiểm tra lại.');
  }
  if (code === 'auth/code-expired') {
    return new Error('Mã OTP đã hết hạn. Vui lòng gửi lại mã mới.');
  }
  if (code === 'auth/billing-not-enabled') {
    return new Error('Firebase Phone Auth yêu cầu bật gói Blaze hoặc dùng số điện thoại test trong Firebase Console.');
  }
  if (code === 'auth/requires-recent-login') {
    return new Error('Vì lý do bảo mật, vui lòng đăng xuất và đăng nhập lại trước khi thực hiện thao tác này.');
  }
  if (code === 'auth/credential-already-in-use' || code === 'auth/provider-already-linked') {
    return new Error('Tài khoản Google này đã được liên kết trước đó.');
  }
  return err instanceof Error ? err : new Error('Xác thực thất bại. Vui lòng thử lại.');
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [adminRole, setAdminRole] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAdminRole(null);
        setLoading(false);
        return;
      }

      try {
        const res = await verifyAdminServerSide();
        setIsAdmin(res.isAdmin);
        setAdminRole(res.role ?? null);
      } catch {
        setIsAdmin(false);
        setAdminRole(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const loginUser = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase chưa được cấu hình (.env.local). Xem FIREBASE_SETUP.md để kích hoạt đăng nhập.');
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setUser(cred.user);
      let adminStatus = false;
      try {
        const check = await verifyAdminServerSide();
        adminStatus = check.isAdmin;
        setIsAdmin(check.isAdmin);
        setAdminRole(check.role ?? null);
      } catch {
        setIsAdmin(false);
        setAdminRole(null);
      }
      return { isAdmin: adminStatus };
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase chưa được cấu hình (.env.local).');
    }
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      setUser(cred.user);
      let adminStatus = false;
      try {
        const check = await verifyAdminServerSide();
        adminStatus = check.isAdmin;
        setIsAdmin(check.isAdmin);
        setAdminRole(check.role ?? null);
      } catch {
        setIsAdmin(false);
        setAdminRole(null);
      }
      return { isAdmin: adminStatus };
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const sendPhoneOtp = useCallback(async (phone: string, containerId: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase chưa được cấu hình (.env.local).');
    }
    try {
      const digits = phone.replace(/\D/g, '');
      const e164 = digits.startsWith('0')
        ? `+84${digits.slice(1)}`
        : digits.startsWith('84')
          ? `+${digits}`
          : phone.trim();

      const existing = (window as unknown as { __bepnhaRecaptcha?: RecaptchaVerifier }).__bepnhaRecaptcha;
      if (existing) {
        try {
          existing.clear();
        } catch {
          // ignore
        }
        (window as unknown as { __bepnhaRecaptcha?: RecaptchaVerifier }).__bepnhaRecaptcha = undefined;
      }

      const hostEl = document.getElementById(containerId);
      if (!hostEl) {
        throw new Error('Không tìm thấy vùng xác thực reCAPTCHA. Vui lòng tải lại trang.');
      }
      // Always mount into a fresh child node so reCAPTCHA never throws "already rendered"
      hostEl.innerHTML = '';
      const freshSlot = document.createElement('div');
      hostEl.appendChild(freshSlot);

      const verifier = new RecaptchaVerifier(auth, freshSlot, { size: 'invisible' });
      (window as unknown as { __bepnhaRecaptcha?: RecaptchaVerifier }).__bepnhaRecaptcha = verifier;

      return await signInWithPhoneNumber(auth, e164, verifier);
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const verifyPhoneOtp = useCallback(async (confirmation: ConfirmationResult, code: string) => {
    try {
      const cred = await confirmation.confirm(code.trim());
      setUser(cred.user);
      let adminStatus = false;
      try {
        const check = await verifyAdminServerSide();
        adminStatus = check.isAdmin;
        setIsAdmin(check.isAdmin);
        setAdminRole(check.role ?? null);
      } catch {
        setIsAdmin(false);
        setAdminRole(null);
      }
      return { isAdmin: adminStatus };
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const registerCustomer = useCallback(async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase chưa được cấu hình (.env.local). Xem FIREBASE_SETUP.md để kích hoạt đăng ký.');
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      setUser(cred.user);
      setIsAdmin(false);
      setAdminRole(null);
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase chưa được cấu hình (.env.local).');
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const updateUserProfile = useCallback(async (displayName: string) => {
    if (!auth?.currentUser) throw new Error('Bạn chưa đăng nhập.');
    try {
      await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser } as User);
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const changeUserPassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!auth?.currentUser || !auth.currentUser.email) {
      throw new Error('Tài khoản hiện tại không sử dụng mật khẩu Email.');
    }
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const sendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) throw new Error('Bạn chưa đăng nhập.');
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const linkGoogleAccount = useCallback(async () => {
    if (!auth?.currentUser) throw new Error('Bạn chưa đăng nhập.');
    try {
      const provider = new GoogleAuthProvider();
      const res = await linkWithPopup(auth.currentUser, provider);
      setUser(res.user);
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const loginAdmin = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase chưa được cấu hình. Vui lòng thiết lập .env.local theo hướng dẫn FIREBASE_SETUP.md.');
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const check = await verifyAdminServerSide();
      if (!check.isAdmin) {
        await signOut(auth);
        throw new Error('Tài khoản này chưa được cấp quyền quản trị BẾP NHÀ.');
      }
      setUser(cred.user);
      setIsAdmin(true);
      setAdminRole(check.role ?? 'admin');
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  }, []);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setIsAdmin(false);
    setAdminRole(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        adminRole,
        loading,
        loginUser,
        loginWithGoogle,
        sendPhoneOtp,
        verifyPhoneOtp,
        registerCustomer,
        resetPassword,
        updateUserProfile,
        changeUserPassword,
        sendVerificationEmail,
        linkGoogleAccount,
        loginAdmin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
