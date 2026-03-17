import { supabase } from '../lib/supabase';
import { User, LoginRequest, RegisterRequest } from '../types';

export const authService = {
  async login(credentials: LoginRequest) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) throw error;

    if (data.user) {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (userError) throw userError;

      return {
        user: this.mapUser(userData),
        session: data.session,
      };
    }

    throw new Error('Login failed');
  },

  async register(userData: RegisterRequest) {
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
    });

    if (error) throw error;

    if (data.user) {
      const isGovtOfficial = userData.role === 'govt_official';

      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .insert([
          {
            id: data.user.id,
            email: userData.email,
            full_name: userData.fullName,
            phone_number: userData.phoneNumber,
            role: userData.role || 'public',
            designation: userData.designation,
            department: userData.department,
            designation_rank: userData.designationRank || 0,
            is_verified: !isGovtOfficial,
          },
        ])
        .select()
        .single();

      if (profileError) throw profileError;

      return {
        user: this.mapUser(profileData),
        session: data.session,
      };
    }

    throw new Error('Registration failed');
  },

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return this.mapUser(data);
  },

  async refreshSession() {
    const { data, error } = await supabase.auth.refreshSession();
    if (error) throw error;
    return data.session;
  },

  mapUser(data: any): User {
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      phoneNumber: data.phone_number,
      role: data.role,
      designation: data.designation,
      department: data.department,
      designationRank: data.designation_rank,
      isActive: data.is_active,
      isVerified: data.is_verified,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },
};
