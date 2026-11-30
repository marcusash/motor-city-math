(function () {
    'use strict';

    function element(tag, text, className) {
        var node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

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
        root.querySelectorAll('.summary-card').forEach(function (card) {
            var paragraphs = Array.from(card.children).filter(function (child) {
                return child.matches('p');
            });
            if (!paragraphs.length) return;
            var notes = element('details', undefined, 'report-context');
            notes.append(element('summary', 'Scoring notes'));
            paragraphs.forEach(function (paragraph) { notes.append(paragraph); });
            card.append(notes);
        });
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
                card.append(element('h2', 'Q' + cells[0].textContent.trim()));
                card.append(element('p', cells[4].textContent.trim(), 'question-score'));
                var layout = element('div', undefined, 'question-layout');
                var work = element('div', undefined, 'question-work');
                work.append(element('h3', "Kai's work"));
                work.append.apply(work, Array.from(cells[2].childNodes));
                var assessment = element('div', undefined, 'question-assessment');
                assessment.append(element('h3', 'Question and grading'));
                assessment.append.apply(assessment, Array.from(cells[1].childNodes));
                assessment.append.apply(assessment, Array.from(cells[3].childNodes));
                layout.append(work, assessment);
                card.append(layout);
                cards.append(card);
            });
            wrap.replaceWith(cards);
        });
        root.querySelectorAll('details').forEach(function (details) {
            if (details.querySelector('img.source-image')) details.open = true;
        });
        root.querySelectorAll('img').forEach(function (image) {
            image.loading = 'eager';
        });
        if (typeof renderMathInElement === 'function') {
            renderMathInElement(root, {
                delimiters: [
                    { left: '\\(', right: '\\)', display: false },
                    { left: '\\[', right: '\\]', display: true }
                ],
                throwOnError: true,
                trust: false
            });
        }
    });
}());
