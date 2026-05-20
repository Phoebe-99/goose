import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';

export function useAuth() {
  const { session, profile, setSession, setProfile, setIsBootstrapping, reset } = useStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id).finally(() => setIsBootstrapping(false));
      } else {
        setIsBootstrapping(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session) {
        await fetchProfile(session.user.id);
      } else {
        reset();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    setProfile(data);
  }

  async function sendOTP(email: string) {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) throw error;
  }

  async function verifyOTP(email: string, token: string) {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) throw error;
  }

  async function signOut() {
    await supabase.auth.signOut();
    reset();
  }

  async function updateDisplayName(name: string) {
    if (!session) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('profiles')
      .update({ display_name: name })
      .eq('id', session.user.id)
      .select()
      .single();

    if (error) throw error;
    setProfile(data);
  }

  return { session, profile, sendOTP, verifyOTP, signOut, updateDisplayName };
}
