import { supabase } from "../lib/supabase";

export const authService = {
  async signUp({ email, password, displayName, captchaToken }) {
    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
        captchaToken,
      },
    });
  },

  async signIn({ email, password, captchaToken }) {
    return await supabase.auth.signInWithPassword({
      email,
      password,
      options: {
        captchaToken,
      },
    });
  },

  async signOut() {
    return await supabase.auth.signOut();
  },

  async resetPassword(email, captchaToken) {
    return await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
      captchaToken,
    });
  },

  async updatePassword(password) {
    return await supabase.auth.updateUser({
      password,
    });
  },
};
