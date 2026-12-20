const chapters = ['theory', 'technical', 'artifacts', 'exercises', 'scenario'];

let draggedItemId = null;

const exerciseSolutions = {
    sequence: [
        'sequence-step-virtual-machine-shutdown',
        'sequence-step-hash-verification',
        'sequence-step-image-import',
        'sequence-step-artifact-analysis',
        'sequence-step-report-writing'
    ]
};

const quizQuestions = [
    {
        question: 'Wozu wird ein SHA-256-Hash eines forensischen Images verwendet?',
        answers: [
            'Um die Integrität des Images zu überprüfen',
            'Um gelöschte Dateien automatisch wiederherzustellen',
            'Um das Image zu verschlüsseln'
        ],
        correct: 0
    },
    {
        question: 'Welche Information liefert der Registry-Schlüssel USBSTOR typischerweise?',
        answers: [
            'Den Inhalt aller Dateien auf dem USB-Stick',
            'Informationen zu angeschlossenen USB-Massenspeichern, etwa Hersteller und Gerätekennung',
            'Den Zeitpunkt jeder geöffneten Datei'
        ],
        correct: 1
    },
    {
        question: 'Wofür ist die $MFT (Master File Table) besonders relevant?',
        answers: [
            'Für Metadaten und Dateisystemeinträge, auch zu gelöschten Dateien',
            'Für den Netzwerkverkehr des Rechners',
            'Für die Liste installierter Bildschirmauflösungen'
        ],
        correct: 0
    },
    {
        question: 'Was können LNK-Dateien und „Zuletzt verwendet“-Einträge belegen?',
        answers: [
            'Dass ein Benutzer ein bestimmtes Passwort eingegeben hat',
            'Hinweise auf geöffnete Dateien und deren ursprüngliche Pfade',
            'Die vollständige Kopie einer gelöschten Datei'
        ],
        correct: 1
    },
    {
        question: 'Was ist vor der Analyse eines Disk-Images in Autopsy sinnvoll?',
        answers: [
            'Das Originalmedium verändern, damit Autopsy es schneller einliest',
            'Das Image sichern und seine Integrität anhand eines Hashwerts prüfen',
            'Die Ereignisprotokolle auf dem Original löschen'
        ],
        correct: 1
    },
    {
        question: 'Welche Quelle eignet sich für Zeitinformationen zu Systemereignissen?',
        answers: [
            'Windows-Ereignisprotokolle wie System.evtx',
            'Die Dateiendung .txt allein',
            'Der Name des Benutzerkontos'
        ],
        correct: 0
    },
    {
        question: 'Was gehört zu einer nachvollziehbaren forensischen Untersuchung?',
        answers: [
            'Ergebnisse ohne Beschreibung der Arbeitsschritte präsentieren',
            'Untersuchungsschritte und Ergebnisse dokumentieren',
            'Nur die auffälligsten Dateien sichern und den Rest verwerfen'
        ],
        correct: 1
    }
];

function switchTab(chapterId) {
    if (!chapters.includes(chapterId)) {
        return;
    }

    document.querySelectorAll('.chapterSection').forEach((content) => {
        content.hidden = content.id !== `chapter-content-${chapterId}`;
    });

    document.querySelectorAll('.chapterTab').forEach((button) => {
        const isActive = button.id === `chapter-tab-${chapterId}`;
        button.setAttribute('aria-selected', String(isActive));
    });
}

function showFeedback(element, message, type) {
    element.textContent = message;
    element.dataset.feedback = type;
    element.hidden = false;
}

function hideFeedback(element) {
    element.textContent = '';
    delete element.dataset.feedback;
    element.hidden = true;
}

function getExerciseItem(container) {
    return container.querySelector('.draggableItem');
}

function resetExercise(exerciseId) {
    const source = document.querySelector(`.itemSource[data-exercise="${exerciseId}"]`);
    const items = Array.from(document.querySelectorAll(`.itemSource[data-exercise="${exerciseId}"] .draggableItem, .dropZone[data-exercise="${exerciseId}"] .draggableItem`));

    items.sort((first, second) => Number(first.dataset.order) - Number(second.dataset.order));
    items.forEach((item) => source.appendChild(item));

    document.querySelectorAll(`.dropZone[data-exercise="${exerciseId}"]`).forEach((zone) => {
        delete zone.dataset.status;
    });

    const feedbackId = exerciseId === 'sequence' ? 'sequence-exercise-feedback' : 'artifact-matching-feedback';
    const feedback = document.getElementById(feedbackId);
    hideFeedback(feedback);
}

function checkSequence() {
    const zones = Array.from(document.querySelectorAll('.dropZone[data-exercise="sequence"]'));
    let correctCount = 0;
    let filledCount = 0;

    zones.forEach((zone, index) => {
        const item = getExerciseItem(zone);
        const isCorrect = item && item.id === exerciseSolutions.sequence[index];
        if (isCorrect) {
            zone.dataset.status = 'correct';
        } else if (item) {
            zone.dataset.status = 'incorrect';
        } else {
            delete zone.dataset.status;
        }
        if (item) {
            filledCount += 1;
        }
        if (isCorrect) {
            correctCount += 1;
        }
    });

    const feedback = document.getElementById('sequence-exercise-feedback');
    if (correctCount === exerciseSolutions.sequence.length) {
        showFeedback(feedback, 'Richtig! Die forensische Ablaufkette ist vollständig und korrekt.', 'success');
    } else {
        const missing = exerciseSolutions.sequence.length - filledCount;
        const message = missing
            ? `${correctCount} von 5 Positionen sind richtig. Bitte belege noch ${missing} ${missing === 1 ? 'Position' : 'Positionen'}.`
            : `${correctCount} von 5 Positionen sind richtig. Prüfe die markierten Schritte und versuche es erneut.`;
        showFeedback(feedback, message, 'error');
    }
}

function checkArtifacts() {
    const zones = Array.from(document.querySelectorAll('.dropZone[data-exercise="artifacts"]'));
    let correctCount = 0;
    let filledCount = 0;

    zones.forEach((zone) => {
        const item = getExerciseItem(zone);
        const isCorrect = item && item.id === zone.dataset.match;
        if (isCorrect) {
            zone.dataset.status = 'correct';
        } else if (item) {
            zone.dataset.status = 'incorrect';
        } else {
            delete zone.dataset.status;
        }
        if (item) {
            filledCount += 1;
        }
        if (isCorrect) {
            correctCount += 1;
        }
    });

    const feedback = document.getElementById('artifact-matching-feedback');
    if (correctCount === zones.length) {
        showFeedback(feedback, 'Richtig! Alle vier Artefakte sind passend zugeordnet.', 'success');
    } else {
        const missing = zones.length - filledCount;
        const message = missing
            ? `${correctCount} von 4 Zuordnungen sind richtig. Bitte fülle noch ${missing} ${missing === 1 ? 'Zuordnung' : 'Zuordnungen'} aus.`
            : `${correctCount} von 4 Zuordnungen sind richtig. Prüfe die markierten Artefakte und versuche es erneut.`;
        showFeedback(feedback, message, 'error');
    }
}

function renderQuiz() {
    const container = document.getElementById('final-quiz-questions');
    container.innerHTML = '';
    document.getElementById('final-quiz-score').textContent = `0 / ${quizQuestions.length}`;
    const feedback = document.getElementById('final-quiz-feedback');
    hideFeedback(feedback);

    quizQuestions.forEach((question, questionIndex) => {
        const card = document.createElement('article');
        card.className = 'quizQuestion';
        const heading = document.createElement('h3');
        heading.textContent = `${questionIndex + 1}. ${question.question}`;
        card.appendChild(heading);

        const answers = document.createElement('div');
        answers.className = 'quizAnswers';
        question.answers.forEach((answer, answerIndex) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'quizAnswer';
            button.dataset.question = String(questionIndex);
            button.dataset.answer = String(answerIndex);
            button.textContent = answer;
            answers.appendChild(button);
        });
        card.appendChild(answers);

        const result = document.createElement('p');
        result.className = 'quizAnswerFeedback';
        result.setAttribute('aria-live', 'polite');
        card.appendChild(result);
        container.appendChild(card);
    });
}

function answerQuizQuestion(button) {
    if (button.disabled) {
        return;
    }

    const questionIndex = Number(button.dataset.question);
    const answerIndex = Number(button.dataset.answer);
    const question = quizQuestions[questionIndex];
    const card = button.closest('.quizQuestion');
    const buttons = Array.from(card.querySelectorAll('.quizAnswer'));
    const isCorrect = answerIndex === question.correct;

    buttons.forEach((answerButton) => {
        answerButton.disabled = true;
        if (Number(answerButton.dataset.answer) === question.correct) {
            answerButton.dataset.answerState = 'correct';
        }
    });
    if (!isCorrect) {
        button.dataset.answerState = 'incorrect';
    }

    const result = card.querySelector('.quizAnswerFeedback');
    result.textContent = isCorrect
        ? 'Richtig.'
        : `Nicht ganz. Richtig ist: ${question.answers[question.correct]}`;

    const answered = document.querySelectorAll('.quizAnswer:disabled').length / question.answers.length;
    const score = document.querySelectorAll('.quizAnswer[data-answer-state="correct"]').length;
    document.getElementById('final-quiz-score').textContent = `${score} / ${quizQuestions.length}`;

    if (answered === quizQuestions.length) {
        const feedback = document.getElementById('final-quiz-feedback');
        const message = `Quiz abgeschlossen: ${score} von ${quizQuestions.length} Punkten erreicht.`;
        showFeedback(feedback, message, score === quizQuestions.length ? 'success' : 'neutral');
    }
}

function answerMftQuestion(button) {
    if (button.disabled) {
        return;
    }

    const quiz = button.closest('.scenarioMftQuiz');
    const isCorrect = button.dataset.mftAnswer === 'correct';
    quiz.dataset.selectedAnswer = button.textContent.trim();
    quiz.querySelectorAll('[data-mft-answer]').forEach((answerButton) => {
        answerButton.disabled = true;
        if (answerButton.dataset.mftAnswer === 'correct') {
            answerButton.dataset.answerState = 'correct';
        }
    });
    if (!isCorrect) {
        button.dataset.answerState = 'incorrect';
    }

    quiz.querySelector('[data-mft-feedback]').textContent = isCorrect
        ? 'Richtig. Gelöschte MFT-Einträge können erhalten bleiben, bis ihr Speicherplatz wiederverwendet wird. Für konkrete Verschiebeereignisse kann zusätzlich das $UsnJrnl Hinweise liefern.'
        : 'Nicht ganz. Die MFT kann Hinweise enthalten, speichert aber kein vollständiges Verschiebeprotokoll. Gelöschte Einträge können bis zur Wiederverwendung erhalten bleiben.';
}

function getScenarioAnswers() {
    return Array.from(document.querySelectorAll('#chapter-content-scenario .scenarioStep')).map((step) => {
        const heading = step.querySelector('h3');
        const stepNumber = step.querySelector('.stepNumber');
        const groups = Array.from(step.querySelectorAll('.scenarioStructuredAnswer .scenarioAnswerGroup')).map((group) => {
            const groupHeading = group.querySelector('h5');
            const fields = Array.from(group.querySelectorAll('input, textarea')).map((field) => {
                const label = field.labels && field.labels.length
                    ? field.labels[0].textContent.trim()
                    : '';
                return {
                    label,
                    value: field.value.trim() || '(Keine Eingabe)'
                };
            });

            return {
                heading: groupHeading ? groupHeading.textContent.trim() : 'Antwort',
                fields
            };
        }).filter((group) => group.fields.length > 0);

        const quiz = step.querySelector('.scenarioMftQuiz');
        return {
            heading: heading ? heading.textContent.trim() : 'Szenarioabschnitt',
            number: stepNumber ? stepNumber.textContent.trim() : '',
            groups,
            quiz: quiz ? {
                question: quiz.querySelector('h3').textContent.trim(),
                answer: quiz.dataset.selectedAnswer || '(Keine Antwort ausgewählt)'
            } : null
        };
    });
}

function escapeMarkdown(value) {
    return value.replace(/([\\`*_{}[\]()#+.!|>~-])/g, '\\$1');
}

function createScenarioExport(format) {
    const answers = getScenarioAnswers();
    const lines = format === 'md'
        ? ['# Forensik-Tutorium – Kapitel 5: Szenario', '']
        : ['FORENSIK-TUTORIUM – KAPITEL 5: SZENARIO', ''];

    answers.forEach((section) => {
        if (format === 'md') {
            lines.push(`## ${escapeMarkdown(section.number)} – ${escapeMarkdown(section.heading)}`, '');
        } else {
            lines.push(`${section.number} – ${section.heading}`, '='.repeat(section.heading.length + section.number.length + 3));
        }

        section.groups.forEach((group) => {
            if (format === 'md') {
                lines.push(`### ${escapeMarkdown(group.heading)}`, '');
                group.fields.forEach((field) => {
                    const value = escapeMarkdown(field.value).replace(/\n/g, '\n  ');
                    lines.push(field.label
                        ? `- **${escapeMarkdown(field.label)}:** ${value}`
                        : value);
                });
                lines.push('');
            } else {
                lines.push(group.heading);
                group.fields.forEach((field) => {
                    const value = field.value.replace(/\n/g, '\n    ');
                    lines.push(field.label ? `  ${field.label}: ${value}` : `  ${value}`);
                });
                lines.push('');
            }
        });

        if (section.quiz) {
            if (format === 'md') {
                lines.push(`### MFT-Wissensfrage: ${escapeMarkdown(section.quiz.question)}`, '');
                lines.push(escapeMarkdown(section.quiz.answer), '');
            } else {
                lines.push(`MFT-Wissensfrage: ${section.quiz.question}`);
                lines.push(`  Antwort: ${section.quiz.answer}`, '');
            }
        }
    });

    return lines.join('\n');
}

function downloadScenarioAnswers(format) {
    const content = createScenarioExport(format);
    const mimeType = format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const today = new Date();
    const date = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-');

    link.href = url;
    link.download = `forensik-szenario-antworten-${date}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function hideArtefactDetails(button) {
    if (button.parentNode.classList.contains("artefact-hidden")) {
        var button_name = button.parentNode.classList.remove("artefact-hidden");
    } else {
        var button_name = button.parentNode.classList.add("artefact-hidden");
    }
    
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.chapterTab').forEach((button) => {
        button.setAttribute('aria-selected', String(button.id === 'chapter-tab-theory'));
    });

    document.querySelectorAll('.draggableItem').forEach((item) => {
        item.addEventListener('dragstart', (event) => {
            draggedItemId = item.id;
            event.dataTransfer.setData('text/plain', item.id);
            event.dataTransfer.effectAllowed = 'move';
        });
        item.addEventListener('dragend', () => {
            draggedItemId = null;
        });
    });

    document.querySelectorAll('.itemSource, .dropZone').forEach((target) => {
        target.addEventListener('dragover', (event) => {
            const draggedItem = document.getElementById(draggedItemId);
            const draggedContainer = draggedItem && draggedItem.closest('[data-exercise]');
            if (draggedContainer && draggedContainer.dataset.exercise === target.dataset.exercise) {
                event.preventDefault();
                target.dataset.dragOver = 'true';
            }
        });

        target.addEventListener('dragleave', () => delete target.dataset.dragOver);
        target.addEventListener('drop', (event) => {
            event.preventDefault();
            delete target.dataset.dragOver;
            const draggedId = event.dataTransfer.getData('text/plain') || draggedItemId;
            const draggedItem = document.getElementById(draggedId);
            const origin = draggedItem && draggedItem.parentElement;
            const draggedContainer = draggedItem && draggedItem.closest('[data-exercise]');
            if (!draggedItem || !origin || origin === target ||
                !draggedContainer || draggedContainer.dataset.exercise !== target.dataset.exercise) {
                return;
            }

            const displacedItem = target.classList.contains('dropZone') ? getExerciseItem(target) : null;
            target.appendChild(draggedItem);
            if (displacedItem) {
                origin.appendChild(displacedItem);
            }

            const exerciseId = target.dataset.exercise;
            document.querySelectorAll(`.dropZone[data-exercise="${exerciseId}"]`).forEach((zone) => {
                delete zone.dataset.status;
            });
            const feedbackId = exerciseId === 'sequence' ? 'sequence-exercise-feedback' : 'artifact-matching-feedback';
            const feedback = document.getElementById(feedbackId);
            hideFeedback(feedback);
        });
    });

    document.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button) {
            return;
        }
        if (button.dataset.reset) {
            resetExercise(button.dataset.reset);
        } else if (button.dataset.check === 'sequence') {
            checkSequence();
        } else if (button.dataset.check === 'artifacts') {
            checkArtifacts();
        } else if (button.hasAttribute('data-reset-quiz')) {
            renderQuiz();
        } else if (button.dataset.exportScenario) {
            downloadScenarioAnswers(button.dataset.exportScenario);
        } else if (button.hasAttribute('data-mft-answer')) {
            answerMftQuestion(button);
        } else if (button.classList.contains('quizAnswer')) {
            answerQuizQuestion(button);
        }
    });

    renderQuiz();
    switchTab('theory');
});
