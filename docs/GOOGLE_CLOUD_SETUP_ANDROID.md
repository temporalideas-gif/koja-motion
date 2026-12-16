# Google Cloud Text-to-Speech setup on Android (for KOJA narration)

Everything below is done in **Chrome on Android**. Nothing is installed on the phone.
Allow about 15 minutes. **Setting up credentials costs nothing.** Charges only happen when a workflow run is
started with *Narration source = google* **and** the box *“I approve billable Google TTS usage”* is ticked.

> Tip: Google Cloud Console and GitHub settings pages are easier to use in desktop layout:
> Chrome **⋮ (top right) → tick “Desktop site”**. Zoom with two fingers.

---

## Part 1: Create a Google Cloud project
1. Open Chrome and go to **console.cloud.google.com**. Sign in with your Google account. If asked, accept the Terms of Service.
2. Tap the **project picker** at the top of the page (it shows “Select a project” or the current project name).
3. Tap **NEW PROJECT**.
4. Project name: `koja-tts` (any name works). Leave *Location* as is. Tap **CREATE**.
5. When the notification says it is ready, open the project picker again and **select `koja-tts`**. Check that its name is shown at the top before you continue.

## Part 2: Turn on billing (required by Google even for small usage)
1. Tap **☰ (top left) → Billing**.
2. If it says *“This project has no billing account”*, tap **LINK A BILLING ACCOUNT**. Choose an existing account, or tap **CREATE BILLING ACCOUNT** and enter your country and payment card.
3. Check pricing first: open **cloud.google.com/text-to-speech/pricing** and look up **Chirp 3: HD voices** (per million characters, plus any monthly free tier). One full KOJA narration is about **656 characters**.

## Part 3: Set a budget alert (recommended)
1. **☰ → Billing → Budgets & alerts → CREATE BUDGET.**
2. Name: `koja-tts`. Scope: project `koja-tts`. Tap **NEXT**.
3. Budget type: *Specified amount*, e.g. **5** (in your billing currency). Tap **NEXT**.
4. Keep the alert thresholds at 50 %, 90 % and 100 %. Make sure *Email alerts to billing admins and users* is ticked. Tap **FINISH**.
   *Note: a budget only sends alerts; it does not stop spending. The workflow's 1,500-character limit per run and the approval box are the hard limits.*

## Part 4: Enable the Text-to-Speech API
1. **☰ → APIs & Services → Library.**
2. Search for **Cloud Text-to-Speech API** and tap it.
3. Tap **ENABLE** and wait until the API's overview page appears.

## Part 5: Create a restricted API key (recommended option)
1. **☰ → APIs & Services → Credentials.**
2. Tap **+ CREATE CREDENTIALS → API key**.
   If Google asks how the key should be authenticated (some accounts show this), choose the plain API key option, not the one tied to a service account.
3. A dialog shows the new key. **Do not copy it yet.** Tap **EDIT API KEY** (or close the dialog and tap the key's name in the list).
4. Name: `koja-github-actions`.
5. **Application restrictions:** **None**. GitHub's servers have changing IP addresses, so IP restrictions would block the workflow.
6. **API restrictions:** select **Restrict key**. Open the dropdown, tick **Cloud Text-to-Speech API** only, then tap **OK**.
7. Tap **SAVE**. Wait about a minute for the restriction to take effect.
8. On the Credentials page, tap **SHOW KEY** next to `koja-github-actions`, then the **copy** icon.
   Paste it **only** into GitHub in Part 6, not into a chat, note, email or the repository.

## Part 6: Store the key as a GitHub secret
The GitHub Android app cannot edit repository secrets, so use Chrome.
1. Go to **github.com/temporalideas-gif/koja-motion/settings/secrets/actions** (sign in if asked).
   You can also get there from the repository: **Settings → Secrets and variables → Actions**. Settings only appears in desktop layout or in the ⋯ menu.
2. Tap **New repository secret**.
3. Name: `GOOGLE_TTS_API_KEY` (exactly this, all capitals).
4. Secret: long-press → **Paste**. Make sure there is no space or line break before or after the key.
5. Tap **Add secret**. GitHub never shows the value again, and it is masked as `***` in workflow logs.
6. Clear your clipboard: open Gboard → **clipboard icon** → delete the copied item. You can also copy any other text to overwrite it.

The repository is public, but secrets are **not** visible to visitors or forks. The workflow can only be started manually by someone with write access.

## Part 7: Free credential test (no audio, nothing billed)
1. github.com → repository → **Actions → Render video → Run workflow**.
2. Branch: `main`. Composition: **KojaKnotsNarrated**. Narration source: **google**.
   **Leave “I approve billable Google TTS usage” unticked.**
3. Tap **Run workflow**. The run is **expected to end red** at the step *“Stop if billable audio is not approved”*.
   Open the run and check the step *“Google credentials check (free, no synthesis)”*:
   - `Google credentials OK · … id-ID voices …` and `voice id-ID-Chirp3-HD-Charon: available` → setup is correct.
   - `HTTP 400 API key not valid` → the secret value is wrong; repeat Parts 5.8 and 6.
   - `HTTP 403 … has not been used … or it is disabled` → repeat Part 4 (and wait a few minutes).
   - `HTTP 403 … API_KEY_SERVICE_BLOCKED` → in Part 5.6, Text-to-Speech was not ticked.
   - `HTTP 403 … billing` → repeat Part 2.

   The voice check only lists voices. It does not generate audio and costs nothing.
4. Then tell Claude the free test passed. The **first billable narration run happens only after you explicitly authorize it.**

---

## Option B: Service account (only if you cannot use an API key)
This is harder on Android because you must copy the text of a JSON file.
1. **☰ → IAM & Admin → Service Accounts → + CREATE SERVICE ACCOUNT.** Name `koja-tts`. Tap **CREATE AND CONTINUE**, skip roles (tap **CONTINUE**), then tap **DONE**.
2. Tap the new account → **KEYS** tab → **ADD KEY → Create new key → JSON → CREATE**. A `.json` file downloads.
   (If key creation is blocked by an organisation policy, use the API key option instead.)
3. Open the file in a plain-text editor app and select all text → **Copy**. Note that *Files by Google* can preview the file but may not let you copy.
4. In GitHub add the secret **`GCP_SA_KEY`** with the full JSON as its value. Optionally add **`GOOGLE_CLOUD_PROJECT`** = your project ID (shown on the Cloud Console home page).
5. **Delete the downloaded JSON** from Downloads (Files app → Downloads → long-press → Delete) and clear the clipboard.
6. Run the free test in Part 7.

If both secrets exist, the API key is used.

## Revoking or rotating
- Revoke the key: Cloud Console → **APIs & Services → Credentials →** tap the key → **DELETE**. This takes effect within minutes.
- Rotate the key: create a new key (Part 5), update the GitHub secret (Part 6: open `GOOGLE_TTS_API_KEY` → **Update secret**), then delete the old key.
- Stop all spending: **Billing → Account management → Close billing account**, or disable the Text-to-Speech API (Part 4 → **DISABLE API**).
