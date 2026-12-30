# ScopeProof

**Know what was said. Ask about the rest.**

ScopeProof turns a client's project request into an editable draft brief. It labels each point Confirmed, Unclear or Missing and shows the client's own words as proof.

Built by **Team ClearScope** (Dhrumil Parmar) for the BriefReady hackathon challenge.

**Live demo:** ADD_YOUR_VERCEL_LINK_HERE

## Contents

The problem, who it is for, features, pages, how it works, tech stack, setup, deployment, testing, troubleshooting, privacy, limitations and roadmap.

## The problem

Clients often send short requests that leave out features, content, budget or deadlines. If the builder guesses, both sides can end up expecting different things.

## Who it is for

- Freelance web and app developers agreeing on scope
- Designers and small teams handling client requests
- Student teams turning an informal request into a task list

## The three labels

| Label | Meaning | What happens |
|---|---|---|
| Confirmed | Clearly stated by the client | Added to the brief with a quote |
| Unclear | Mentioned but vague or conflicting | Turned into a question |
| Missing | Not stated | Marked "To be confirmed" |

## Features

- Analysis of a pasted client request using the Gemini API
- Confirmed, Unclear and Missing labels that you can change
- Quote checking and click-to-see-proof
- Choices for vague words
- Editable brief and checklist
- Client questions in a friendly or formal tone
- Client reply updates with contradiction flags
- Readiness score and project templates
- Copy, PDF and Word export
- Hindi and Gujarati requests
- Dark mode, sample demo, and mobile and desktop layouts

## Pages

| Page | Purpose |
|---|---|
| `/` | Introduction and sample |
| `/analyze` | Paste a request and pick a template |
| `/review` | Check labels, quotes and vague words |
| `/brief` | Edit, copy and export the brief |
| `/questions` | Copy questions for the client |
| `/reply` | Add the client's answer and see changes |
| `/about` | How it works, privacy and limitations |

## Example

Request: "We need a simple online store for our bakery ASAP."

| Point | Label | Question |
|---|---|---|
| Online store | Confirmed | None |
| Simple | Unclear | Which features must it have? |
| ASAP | Unclear | What date do you need it by? |
| Payments | Missing | How will customers pay? |

Actual results can vary.

## How it works

1. You paste the client's message.
2. A server route sends it to the Gemini API.
3. The response is validated with Zod.
4. Code checks the quotes against the message.
5. You review the labels, edit the brief and send the questions.

## Tech stack

Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Gemini API, Zod, jsPDF, docx, Vitest and Vercel.

## Run it locally

You need Node.js and a Gemini API key.

```bash
git clone https://github.com/Dhrumil2006/ScopeProof.git
cd ScopeProof
npm install
```

Create a file named `.env.local`:

```
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=your_model_name
```

Then start the app and open http://localhost:3000.

```bash
npm run dev
```

Never commit `.env.local`. On Vercel, add both variables under Settings, then redeploy.

## Deploy to Vercel

1. Push the project to GitHub.
2. Import the repository in Vercel.
3. Add `GEMINI_API_KEY` and `GEMINI_MODEL` under Environment Variables.
4. Deploy, and redeploy after changing any variable.

## Testing the app

Try a vague request, a detailed one, one that contradicts itself and one in Hindi or Gujarati. Check that every Confirmed point has a matching quote and that nothing was invented.

## Troubleshooting

| Problem | Fix |
|---|---|
| "AI model is missing" | Set `GEMINI_MODEL` and restart or redeploy |
| Model not found | Use a current model ID from Google AI Studio |
| Slow page loads locally | Run `npm run build`, then `npm start` |

## Privacy

There is no database. Work is kept temporarily in your browser. The text you analyse is sent to Google's Gemini API, so remove passwords and unnecessary personal details first.

## Limitations

- AI labels can be wrong or differ between runs, so review them.
- A matching quote does not guarantee the meaning is correct.
- The readiness score is a guide, not a measure of accuracy.

## Planned improvements

- Import a whole chat export and trace each detail to its message
- A client approval link for the brief
- A tracker for scope changes after approval

## Team

**Team ClearScope**: Dhrumil Parmar
