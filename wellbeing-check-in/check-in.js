(() => {
    "use strict";

    const questions = [
        { area: "Energy", prompt: "How often do you feel energised and able to manage your everyday activities?" },
        { area: "Nutrition", prompt: "How often do your eating habits support your energy, health, and overall wellbeing?" },
        { area: "Movement", prompt: "How often do you make time for physical activity that feels enjoyable and appropriate for you?" },
        { area: "Sleep", prompt: "How often do you get enough restful sleep to feel recovered and ready for the day?" },
        { area: "Stress", prompt: "How often do you feel able to manage everyday stress and make time to recharge?" },
        { area: "Self-connection", prompt: "How often do you make time to recognise your own needs, feelings, and priorities?" },
        { area: "Consistency", prompt: "How often are you able to maintain the healthy habits and routines that matter to you?" }
    ];

    const responseOptions = ["Rarely", "Sometimes", "Often", "Consistently"];
    const followUps = [
        {
            question: "What do you think most affects your energy?",
            options: ["Not getting enough rest", "Stress or mental overload", "My daily routine", "My eating habits", "Something else"],
            suggestions: [
                "Notice when your energy feels highest and lowest during the day, and what is happening around those times.",
                "Try a brief pause between two responsibilities and notice whether it gives you a moment to reset.",
                "Identify one part of your daily routine that feels draining and consider one small adjustment. For example, lay out your clothes the night before a busy morning.",
                "Notice how your energy changes after meals or snacks, without judging your choices.",
                "Check in with your energy at a few points today and note one thing that may have influenced it."
            ]
        },
        {
            question: "What do you find most challenging about your eating habits?",
            options: ["Finding time to plan and prepare meals", "Knowing what works for me", "Emotional or habitual eating", "Maintaining consistency", "Something else"],
            suggestions: [
                "Choose one meal this week that could be easier to plan, and identify one small way to simplify it. For example, cook an extra portion at dinner for tomorrow’s lunch.",
                "Notice how different meals leave you feeling, without judging or trying to change anything straight away.",
                "When you notice an eating pattern, pause and consider what else you might need in that moment.",
                "Choose one eating habit that already feels manageable and focus on that first. For example, keep a favourite snack in your bag.",
                "Notice one thing that helps food choices feel easier or more supportive for you."
            ]
        },
        {
            question: "What makes it difficult to move your body regularly?",
            options: ["Lack of time", "Low energy or motivation", "Not finding activities I enjoy", "Difficulty fitting movement into my routine", "Something else"],
            suggestions: [
                "Choose one enjoyable activity that fits into a short part of your week. For example, dance to one song while dinner cooks.",
                "Try a gentle five-minute movement break and notice how it feels for you.",
                "List two kinds of movement you have enjoyed before and consider trying one again.",
                "Pair a short movement break with a routine you already have.",
                "Experiment with one small, enjoyable way to move that feels appropriate for you. For example, take a short walk with a friend."
            ]
        },
        {
            question: "What do you think most affects your sleep?",
            options: ["Difficulty switching off mentally", "An inconsistent routine", "Stress or worries", "Not having enough time to sleep", "Something else"],
            suggestions: [
                "Try a short wind-down activity before bed and notice whether it helps you switch off.",
                "Choose one gentle cue to repeat before bed, such as dimming a light or putting your phone aside.",
                "Write down one worry and a possible next step earlier in the evening, if that feels useful.",
                "Look for one small opportunity to protect a little more time for rest this week. For example, finish watching television ten minutes earlier.",
                "Notice what is different on a night when your sleep feels more restful."
            ]
        },
        {
            question: "What makes managing everyday stress difficult?",
            options: ["Too many responsibilities", "Difficulty setting boundaries", "Constant mental demands", "Not making time to recharge", "Something else"],
            suggestions: [
                "Identify one responsibility that could be delayed, shared, or made smaller this week.",
                "Think of one situation where a clear, kind boundary might help, and write down how you could express it.",
                "Set aside a few minutes to write down what is on your mind, then choose one next step.",
                "Add one short pause to your day that gives you a chance to recharge.",
                "Notice one moment when stress rises and what support might help in that moment."
            ]
        },
        {
            question: "What makes it difficult to prioritise your own needs?",
            options: ["Putting other people's needs first", "Not being clear about what I need", "Feeling guilty when I take time for myself", "Difficulty slowing down and reflecting", "Something else"],
            suggestions: [
                "Set aside ten minutes for something that supports you, even if others also need your attention.",
                "Pause once today and ask yourself what you need in this moment.",
                "Try a small, guilt-free pause and remind yourself that your needs matter too.",
                "Take a few quiet minutes to write down what has been taking your attention and what matters to you.",
                "Notice one moment when you could make a little space for your own needs. For example, sit outside for five minutes after lunch."
            ]
        },
        {
            question: "What tends to get in the way of maintaining healthy habits?",
            options: ["An unpredictable schedule", "Setting unrealistic expectations", "Losing motivation", "Difficulty managing setbacks", "Something else"],
            suggestions: [
                "Choose something you already do every day and use it as a reminder for a small habit. For example, you might stretch for two minutes while waiting for your morning coffee.",
                "Make one habit smaller and easier to fit into an ordinary day. For example, start with a five-minute walk.",
                "Reduce one step of friction around a habit you want to continue, such as preparing what you need in advance.",
                "Decide on one kind next step you could take after a disruption, without needing to start again. For example, if you miss your morning walk, take a short stroll after lunch.",
                "Identify the smallest next step that would make a habit easier to return to. For example, put your walking shoes by the door."
            ]
        }
    ];

    const app = document.getElementById("checkin-app");
    const announcement = document.getElementById("checkin-announcement");
    if (!app) return;

    const state = {
        questionIndex: 0,
        answers: Array(questions.length).fill(null),
        priorityIndex: null,
        barrierIndex: null,
        action: "",
        advanceTimer: null
    };

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[character]);
    }

    function focusHeading(message) {
        const heading = app.querySelector("h1");
        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
        }
        if (announcement) announcement.textContent = message;
    }

    function renderQuestion() {
        const item = questions[state.questionIndex];
        const selected = state.answers[state.questionIndex];
        const number = state.questionIndex + 1;
        const choices = responseOptions.map(option => `
            <label class="checkin-choice${selected === option ? " is-selected" : ""}">
                <input type="radio" name="question-answer" value="${option}"${selected === option ? " checked" : ""}>
                <span>${option}</span>
            </label>`).join("");

        app.innerHTML = `
            <section class="checkin-card" aria-labelledby="question-heading">
                <div class="checkin-progress">
                    <div class="checkin-progress-label"><span>Question ${number} of ${questions.length}</span><span>${Math.round((state.questionIndex / questions.length) * 100)}%</span></div>
                    <progress max="${questions.length}" value="${state.questionIndex}" aria-label="${state.questionIndex} of ${questions.length} questions completed"></progress>
                </div>
                ${number === 1 ? '<p class="checkin-intro">Think about how you’ve been feeling over the past two weeks. Choose the answers that feel closest to your experience.</p>' : ""}
                <h1 id="question-heading">${item.area}</h1>
                <p class="checkin-prompt">${item.prompt}</p>
                <fieldset class="checkin-answers">
                    <legend>Choose the answer that feels right for you.</legend>
                    ${choices}
                </fieldset>
                <div class="checkin-actions">
                    <button class="checkin-back" type="button" data-action="back"${state.questionIndex === 0 ? " disabled" : ""}>Back</button>
                    <span class="checkin-auto-note">Selecting an answer moves to the next question.</span>
                </div>
            </section>`;
        focusHeading(`Question ${number} of ${questions.length}: ${item.area}.`);
    }

    function downloadActionPlan() {
        const JsPDF = window.jspdf && window.jspdf.jsPDF;
        if (!JsPDF || state.priorityIndex === null || state.barrierIndex === null) {
            if (announcement) announcement.textContent = "Your action plan is not ready to download yet.";
            return;
        }

        const doc = new JsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 18;
        const contentWidth = pageWidth - margin * 2;
        const accent = [243, 106, 47];
        const ink = [77, 41, 26];
        const muted = [112, 98, 90];
        const divider = [229, 217, 205];
        let y = 21;

        doc.setProperties({
            title: "My Wellbeing Action Plan",
            subject: "Personal wellbeing action plan",
            author: "Nicole Badotti"
        });

        doc.setFont("times", "bold");
        doc.setFontSize(22);
        doc.setTextColor(...accent);
        doc.text("My Wellbeing Action Plan", margin, y);

        y += 12;
        doc.setDrawColor(...divider);
        doc.setLineWidth(0.35);
        doc.line(margin, y, pageWidth - margin, y);
        y += 8;

        function drawSectionTitle(title) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10.5);
            doc.setTextColor(...ink);
            doc.text(title, margin, y);
            y += 6;
        }

        function drawRule() {
            doc.setDrawColor(...divider);
            doc.setLineWidth(0.25);
            doc.line(margin, y, pageWidth - margin, y);
            y += 4;
        }

        function drawSection(title, value, leaveWritingSpace = false) {
            y += 2;
            drawSectionTitle(title);
            if (value) {
                doc.setFont("helvetica", "normal");
                doc.setFontSize(9.5);
                doc.setTextColor(...ink);
                const lines = doc.splitTextToSize(String(value).trim(), contentWidth);
                lines.forEach(line => {
                    doc.text(line, margin, y);
                    y += 4.5;
                });
            } else if (leaveWritingSpace) {
                doc.setDrawColor(...divider);
                doc.setLineWidth(0.25);
                doc.line(margin, y + 2, pageWidth - margin, y + 2);
                doc.line(margin, y + 10, pageWidth - margin, y + 10);
                y += 14;
            }
            y += 1;
            drawRule();
        }

        drawSectionTitle("My check-in");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        questions.forEach((item, index) => {
            doc.setTextColor(...ink);
            doc.text(item.area, margin, y);
            const responseX = margin + doc.getTextWidth(item.area) + 5;
            doc.setTextColor(...accent);
            doc.text(String(state.answers[index] || ""), responseX, y);
            y += 7.2;
        });
        y += 3;

        const followup = followUps[state.priorityIndex];
        drawSection("My priority", questions[state.priorityIndex].area);
        drawSection("What's getting in my way?", followup.options[state.barrierIndex]);
        drawSection("A practical step to consider", followup.suggestions[state.barrierIndex]);
        drawSection("My commitment this week", state.action.trim(), !state.action.trim());

        y += 1;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(...accent);
        doc.text("Small, consistent steps can make a meaningful difference.", margin, y);
        y += 5;
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...ink);
        const closingLines = doc.splitTextToSize(
            "Focus on what feels realistic for your life right now.",
            contentWidth
        );
        closingLines.forEach(line => {
            doc.text(line, margin, y);
            y += 4.5;
        });

        const footerY = pageHeight - 12;
        doc.setDrawColor(...divider);
        doc.setLineWidth(0.25);
        doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...muted);
        doc.text("Nicole Badotti | Health and Wellness Coach", margin, footerY);
        doc.text("nicolebadotti.com", pageWidth - margin, footerY, { align: "right" });

        try {
            doc.save("my-wellbeing-action-plan.pdf");
        } catch (error) {
            if (announcement) announcement.textContent = "The PDF could not be downloaded. Please try again.";
        }
    }

    function renderResults() {
        const summary = questions.map((item, index) => `
            <li><strong>${item.area}</strong><span>${state.answers[index]}</span></li>`).join("");
        const priorityOptions = questions.map((item, index) => `
            <button class="priority-choice" type="button" data-priority="${index}" aria-pressed="${state.priorityIndex === index}">${item.area}</button>`).join("");
        let followup = "";

        if (state.priorityIndex !== null) {
            const item = followUps[state.priorityIndex];
            const options = item.options.map((option, index) => `
                <button class="followup-choice" type="button" data-barrier="${index}" aria-pressed="${state.barrierIndex === index}">${option}</button>`).join("");
            followup = `
                <fieldset class="followup-options" aria-labelledby="followup-question">
                    <legend id="followup-question">${item.question}</legend>
                    ${options}
                </fieldset>`;

            if (state.barrierIndex !== null) {
                followup += `
                    <div class="checkin-suggestion" role="status" aria-live="polite">
                        <h3>A simple place to start</h3>
                        <p>${item.suggestions[state.barrierIndex]}</p>
                    </div>
                    <label class="checkin-action-label" for="checkin-action">What is one small step you would like to take this week?</label>
                    <textarea class="checkin-action-input" id="checkin-action" maxlength="400" placeholder="Your next step is optional.">${escapeHtml(state.action)}</textarea>
                    <p class="checkin-local-note">Your response stays in this page and is not saved or sent anywhere.</p>
                    <button class="cta-button checkin-download" type="button" data-action="download-plan">Download my action plan</button>
                    <div class="checkin-closing">
                        <h2>Would you like some support?</h2>
                        <p>If you’d like to talk through what’s getting in the way and explore how coaching could help, I’d be happy to hear from you.</p>
                        <a class="cta-button" href="https://calendly.com/nicolebadotti/initial-consultation" target="_blank" rel="noopener noreferrer">Book a free 30-minute call</a>
                    </div>`;
            }
        }

        app.innerHTML = `
            <section class="checkin-card checkin-results" aria-labelledby="results-heading">
                <h1 id="results-heading">Your check-in</h1>
                <p class="checkin-results-intro">Here are the responses you chose. There is no overall score or category—use them as a snapshot for reflection.</p>
                <ul class="checkin-summary">${summary}</ul>
                <h2>Which area would you most like to focus on?</h2>
                <div class="priority-options" role="group" aria-label="Choose an area to focus on">${priorityOptions}</div>
                ${followup}
                <div class="checkin-actions">
                    <button class="checkin-back" type="button" data-action="back">Back to Question ${questions.length}</button>
                    <button class="checkin-restart" type="button" data-action="restart">Restart</button>
                </div>
            </section>`;
        focusHeading(state.barrierIndex === null ? "Your responses are ready. Choose an area you would like to focus on." : "Your suggestion and next step are ready.");
    }

    function render() {
        if (state.questionIndex < questions.length) renderQuestion();
        else renderResults();
    }

    app.addEventListener("change", event => {
        const input = event.target.closest('input[name="question-answer"]');
        if (!input || !input.checked || state.questionIndex >= questions.length) return;
        state.answers[state.questionIndex] = input.value;
        app.querySelectorAll('input[name="question-answer"]').forEach(option => { option.disabled = true; });
        app.querySelector(".checkin-choice.is-selected")?.classList.remove("is-selected");
        input.closest(".checkin-choice").classList.add("is-selected");
        if (announcement) announcement.textContent = `${questions[state.questionIndex].area}: ${input.value}.`;
        window.clearTimeout(state.advanceTimer);
        state.advanceTimer = window.setTimeout(() => {
            state.questionIndex += 1;
            render();
        }, 180);
    });

    app.addEventListener("input", event => {
        if (event.target.id === "checkin-action") state.action = event.target.value;
    });

    app.addEventListener("click", event => {
        const downloadPlan = event.target.closest('[data-action="download-plan"]');
        if (downloadPlan) {
            downloadActionPlan();
            return;
        }

        const back = event.target.closest('[data-action="back"]');
        if (back) {
            window.clearTimeout(state.advanceTimer);
            if (state.questionIndex >= questions.length) state.questionIndex = questions.length - 1;
            else state.questionIndex = Math.max(0, state.questionIndex - 1);
            render();
            return;
        }

        const restart = event.target.closest('[data-action="restart"]');
        if (restart) {
            window.clearTimeout(state.advanceTimer);
            state.questionIndex = 0;
            state.answers = Array(questions.length).fill(null);
            state.priorityIndex = null;
            state.barrierIndex = null;
            state.action = "";
            render();
            return;
        }

        const priority = event.target.closest("[data-priority]");
        if (priority) {
            const nextPriority = Number(priority.dataset.priority);
            if (nextPriority !== state.priorityIndex) {
                state.priorityIndex = nextPriority;
                state.barrierIndex = null;
                state.action = "";
            }
            render();
            return;
        }

        const barrier = event.target.closest("[data-barrier]");
        if (barrier) {
            state.barrierIndex = Number(barrier.dataset.barrier);
            render();
        }
    });

    render();
})();
