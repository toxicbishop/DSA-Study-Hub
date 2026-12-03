import { ProfileView } from '../src/views/ProfileView';
import { GetServerSidePropsContext } from 'next';
import { parseCookies } from 'nookies';
import { GoogleUser } from '../src/components/GoogleAuth';
import { SEO } from '../src/components/SEO';
import { useState } from 'react';

export default function Profile({ user }: { user: GoogleUser | null }) {
  const [currentUser, setCurrentUser] = useState(user);

  return (
    <>
      <SEO 
        title="Your Profile" 
        description="Manage your DSA Study Hub account settings, saved progress, and preferences." 
        noindex 
      />
      <ProfileView user={currentUser} onUpdate={setCurrentUser} />
    </>
  );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const cookies = parseCookies(context);
  let user = null;
  try {
    const res = await fetch(`${process.env.API_URL || "http://localhost:5001"}/api/auth/me`, {
      headers: {
        cookie: context.req.headers.cookie || "",
        "X-XSRF-TOKEN": cookies["XSRF-TOKEN"] || "",
      },
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      user = data.success ? data.user : null;
    }
  } catch {
    // ignore
  }

  return {
    props: {
      user,
    },
  };
}
