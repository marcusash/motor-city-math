(function () {
    'use strict';

    function element(tag, text, className) {
        var node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    var collapsed;
    window.addEventListener('beforeprint', function () {
        if (collapsed !== undefined) return;
        var root = document.querySelector('body.mcm-report');
        if (!root) return;
        collapsed = Array.from(root.querySelectorAll('details')).filter(function (detail) { return !detail.open; });
        collapsed.forEach(function (detail) { detail.open = true; });
    });
    window.addEventListener('afterprint', function () {
        (collapsed || []).forEach(function (detail) { detail.open = false; });
        collapsed = undefined;
    });

    window.addEventListener('DOMContentLoaded', function () {
        var root = document.querySelector('body.mcm-report');
        if (!root) return;
        root.querySelectorAll('.error-item').forEach(function (card) {
            card.classList.add('q-card');
        });
        root.querySelectorAll('[style]').forEach(function (node) {
            node.style.removeProperty('background');
            node.style.removeProperty('background-color');
        });
        var title = root.querySelector('h1');
        if (title && !title.closest('.review-header')) {
            var header = element('header', undefined, 'review-header');
            title.before(header);
            header.append(title);
            var subtitle = header.nextElementSibling;
            if (subtitle && subtitle.matches('.subtitle,.meta')) header.append(subtitle);
        }
        var summary = root.querySelector('.summary-card,.score-row,.score-banner');
        if (summary) {
            var notes = root.querySelector('details.notes-card.report-context');
            if (!notes) {
                notes = element('details', undefined, 'notes-card report-context');
                notes.append(element('summary', 'Scoring and source notes'));
            }
            root.querySelectorAll('.summary-card > p,.summary-card > .standards-grid').forEach(function (node) {
                notes.append(node);
            });
            root.querySelectorAll('.notes-card').forEach(function (card) {
                if (card === notes) return;
                Array.from(card.children).forEach(function (child) {
                    if (!child.matches('h2,summary')) notes.append(child);
                });
                card.remove();
            });
            root.querySelectorAll('.standards-grid,.sections-row,.section-row,.highlight-box,.critical-banner,.banner,.pattern-callout').forEach(function (node) {
                if (!node.closest('.q-card,.question-card,.scores-details') && !notes.contains(node)) notes.append(node);
            });
            if (summary.matches('.score-row,.score-banner')) {
                Array.from(summary.children).slice(1).forEach(function (node) { notes.append(node); });
            }
            var label = summary.querySelector(':scope > h2');
            if (label) {
                label.classList.add('score-label');
                if (/teacher/i.test(label.textContent)) label.textContent = 'Teacher-awarded total';
            }
            summary.after(notes);
        }
        root.querySelectorAll('#sections .table-wrap').forEach(function (wrap) {
            var table = wrap.querySelector('table');
            if (!table || table.querySelectorAll('thead th').length !== 5) return;
            var cards = document.createDocumentFragment();
            table.querySelectorAll('tbody > tr').forEach(function (row) {
                var cells = Array.from(row.children);
                if (cells.length !== 5) throw new Error('Invalid graded-question row.');
                var badge = cells[3].querySelector('.badge');
                var status = badge && badge.classList.contains('correct') ? 'correct' :
                    badge && (badge.classList.contains('zero') || badge.classList.contains('incorrect')) ? 'incorrect' : 'partial';
                var card = element('article', undefined, 'q-card ' + status);
                var questionHeader = element('div', undefined, 'question-heading');
                questionHeader.append(element('h2', 'Q' + cells[0].textContent.trim()),
                    element('p', cells[4].textContent.trim(), 'question-score'));
                card.append(questionHeader);
                var prompt = cells[1].firstChild;
                if (prompt && prompt.nodeType === 3) card.append(element('p', prompt.textContent, 'q-problem'));
                var layout = element('div', undefined, 'question-layout');
                var work = element('div', undefined, 'question-work');
                work.append(element('h3', "Kai's visible work"));
                var recorded = element('details');
                recorded.append(element('summary', 'Recorded work'));
                Array.from(cells[2].childNodes).forEach(function (node) {
                    if (node.nodeType === 3) recorded.append(element('p', node.textContent));
                    else work.append(node);
                });
                if (recorded.children.length > 1) work.append(recorded);
                var assessment = element('div', undefined, 'question-assessment');
                Array.from(cells[1].childNodes).forEach(function (node) {
                    if (node.nodeType !== 3) assessment.append(node);
                });
                assessment.append.apply(assessment, Array.from(cells[3].childNodes));
                assessment.querySelectorAll('.badge').forEach(function (badge) {
                    if (/^(Full credit|Partial credit|Zero awarded)$/.test(badge.textContent.trim())) badge.remove();
                });
                layout.append(work, assessment);
                card.append(layout);
                cards.append(card);
            });
            wrap.replaceWith(cards);
        });
        root.querySelectorAll('.q-card,.question-card').forEach(function (card) {
            var legacyHeader = card.querySelector(':scope > .q-header');
            if (legacyHeader) {
                var legacyAward = legacyHeader.querySelector('.badge-score,.pts');
                if (legacyAward) {
                    var legacyTitle = element('h2', Array.from(legacyHeader.children)
                        .filter(function (node) { return node !== legacyAward; })
                        .map(function (node) { return node.textContent.trim(); }).join(' \u00b7 '));
                    legacyHeader.replaceChildren(legacyTitle, legacyAward);
                    legacyHeader.classList.remove('q-header');
                    legacyHeader.classList.add('question-heading');
                    legacyAward.classList.remove('ml-auto');
                    legacyAward.classList.add('question-score');
                }
            }
            var title = card.querySelector(':scope > h2');
            var score = card.querySelector(':scope > .question-score');
            if (title && score) {
                var heading = element('div', undefined, 'question-heading');
                title.before(heading);
                heading.append(title, score);
            }
            var award = card.querySelector(':scope > .question-heading > .question-score');
            if (award && /^\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?(?:\s|$)/.test(award.textContent.trim())) {
                award.prepend(document.createTextNode('Awarded '));
            }
            var workLabel = card.querySelector('.question-work > h3');
            if (workLabel && workLabel.textContent === "Kai's visible work") {
                workLabel.textContent = card.querySelector('.evidence-warning') ?
                    'Visible work after correction' : 'Visible work';
            }
            var assessment = card.querySelector('.question-assessment');
            if (assessment && !assessment.querySelector(':scope > .assessment-label')) {
                assessment.prepend(element('h3', 'Assessment', 'assessment-label'));
            }
            if (!card.querySelector('img')) {
                var work = card.querySelector('.question-work') || card;
                if (!work.querySelector('.evidence-unavailable')) {
                    work.append(element('p', 'Original answer image unavailable', 'note evidence-unavailable'));
                }
            }
        });
        root.querySelectorAll('details').forEach(function (details) {
            if (details.querySelector('img.source-image')) details.open = true;
        });
        root.querySelectorAll('img').forEach(function (image) {
            image.loading = 'eager';
        });
        if (typeof renderMathInElement !== 'function') {
            var error = element('p', 'Equation formatting unavailable.', 'report-error');
            error.setAttribute('role', 'alert');
            root.prepend(error);
            throw new Error('Math renderer did not load.');
        }
        renderMathInElement(root, {
            delimiters: [
                { left: '\\(', right: '\\)', display: false },
                { left: '\\[', right: '\\]', display: true }
            ],
            throwOnError: true,
            trust: false
        });
    });
}());
