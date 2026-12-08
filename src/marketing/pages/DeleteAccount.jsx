import React from "react";
import LandingLayout from "../components/neetforge/LandingLayout";
import Seo from "../components/Seo";

export default function DeleteAccount() {
    return (
        <LandingLayout>
            <Seo
                title="Delete Account & Data | NEETFORGE"
                description="Instructions to permanently delete your NEETFORGE account and associated personal data via the app or support request."
                canonicalPath="/delete-account"
            />
            <div className="max-w-3xl mx-auto px-5 py-28">
                <h1 className="text-4xl font-black text-[#0f172a] mb-3">Delete Your NEETFORGE Account</h1>
                <p className="text-gray-500 text-sm mb-10">
                    You can permanently delete your NEETFORGE account and associated study data at any time using either method below.
                </p>

                {[
                    {
                        title: "1. Instant In-App Deletion (Recommended)",
                        body: "Open the NEETFORGE Android, iOS, or web app, sign in to your account, go to Profile, scroll to the Account section, and tap Delete Account. Confirm the prompt to permanently delete your account immediately.",
                    },
                    {
                        title: "2. Request Deletion via Email",
                        body: "If you no longer have access to the app, send an email to support@neetforge.in from your registered email address with the subject line \"Delete My NEETFORGE Account\". Requests are verified and processed within 7 business days.",
                    },
                    {
                        title: "3. Data Permanently Deleted",
                        body: "Once your deletion request is processed, we permanently erase your profile details (name, email, phone number), Q-Bank & mock test attempts, NeuronZ spaced-repetition progress, bookmarks, notes, and push notification tokens.",
                    },
                    {
                        title: "4. Data Retained for Legal Compliance",
                        body: "If you made a paid subscription purchase, minimal billing/invoice records required under applicable Indian tax and accounting laws may be retained securely. Automated server security logs are purged within 30 days. Deleted accounts cannot be recovered.",
                    },
                ].map((section, i) => (
                    <div key={i} className="mb-8">
                        <h2 className="text-xl font-black text-[#0f172a] mb-3">{section.title}</h2>
                        <p className="text-gray-600 leading-relaxed">{section.body}</p>
                    </div>
                ))}
            </div>
        </LandingLayout>
    );
}
