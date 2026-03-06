/* ================================================================
   NYAAY AI — export.js
   PDF Export Functionality using jsPDF
   ================================================================ */

'use strict';

function exportPDF() {
    const analysis = typeof currentAnalysis !== 'undefined' ? currentAnalysis : null;
    if (!analysis) {
        alert('No analysis found. Please run a case analysis first.');
        return;
    }

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
        const W = doc.internal.pageSize.getWidth();
        let y = 15;
        const margin = 18;
        const contentW = W - margin * 2;

        function addPage() {
            doc.addPage();
            y = 20;
            addHeader();
        }

        function checkY(need = 20) {
            if (y + need > 270) addPage();
        }

        function addHeader() {
            doc.setFillColor(10, 14, 26);
            doc.rect(0, 0, W, 14, 'F');
            doc.setTextColor(201, 168, 76);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.text('NYAAY AI — CONFIDENTIAL LEGAL ANALYSIS REPORT', margin, 9);
            doc.setTextColor(150, 150, 150);
            doc.text(new Date().toLocaleDateString('en-IN'), W - margin, 9, { align: 'right' });
            y = Math.max(y, 20);
        }

        // ── Cover Header ──────────────────────────────────────────────
        doc.setFillColor(10, 14, 26);
        doc.rect(0, 0, W, 50, 'F');

        doc.setTextColor(201, 168, 76);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.text('NYAAY AI', W / 2, 22, { align: 'center' });

        doc.setFontSize(10);
        doc.setTextColor(200, 200, 200);
        doc.text('"JUSTICE, SIMPLIFIED."', W / 2, 30, { align: 'center' });

        doc.setFontSize(12);
        doc.setTextColor(240, 237, 232);
        doc.text('LEGAL CASE ANALYSIS REPORT', W / 2, 38, { align: 'center' });

        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('STRICTLY CONFIDENTIAL | PRIVILEGED COMMUNICATION', W / 2, 44, { align: 'center' });

        y = 58;

        // ── Case Overview ─────────────────────────────────────────────
        doc.setDrawColor(201, 168, 76);
        doc.setLineWidth(0.4);
        doc.line(margin, y, W - margin, y);
        y += 7;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(201, 168, 76);
        doc.text('CASE OVERVIEW', margin, y);
        y += 6;

        const overviewData = [
            ['Case Type', (analysis.caseType || '—').toUpperCase()],
            ['Jurisdiction', analysis.jurisdiction || '—'],
            ['Charges / Sections', analysis.charges || '—'],
            ['Case Strength Score', analysis.score + '% (' + (analysis.score >= 70 ? 'STRONG' : analysis.score >= 45 ? 'MODERATE' : 'WEAK') + ')'],
            ['Risk Level', (analysis.risk || '—').toUpperCase()],
            ['Favourable Outcome', analysis.outcome + '%'],
            ['Analysis Date', new Date().toLocaleString('en-IN')],
        ];

        overviewData.forEach(([label, value]) => {
            checkY(7);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(180, 180, 180);
            doc.text(label + ':', margin, y);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(240, 237, 232);
            doc.text(value, margin + 52, y);
            y += 7;
        });

        y += 4;
        doc.line(margin, y, W - margin, y);
        y += 8;

        // ── Section Helper ────────────────────────────────────────────
        function addSection(title, items, color = [201, 168, 76]) {
            checkY(16);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(...color);
            doc.text(title, margin, y);
            y += 6;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(210, 210, 210);
            (items || []).forEach(item => {
                const lines = doc.splitTextToSize('• ' + item, contentW);
                checkY(lines.length * 5 + 2);
                doc.text(lines, margin + 3, y);
                y += lines.length * 5 + 1;
            });
            y += 5;
        }

        function addRichSection(title, content, color = [201, 168, 76]) {
            checkY(16);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(...color);
            doc.text(title, margin, y);
            y += 6;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(210, 210, 210);
            const lines = doc.splitTextToSize(content, contentW);
            checkY(lines.length * 5 + 2);
            doc.text(lines, margin, y);
            y += lines.length * 5 + 5;
        }

        // ── Strengths & Weaknesses ────────────────────────────────────
        addSection('KEY STRENGTHS', analysis.strengths, [46, 174, 96]);
        addSection('LEGAL WEAKNESSES', analysis.weaknesses, [230, 126, 34]);
        addSection('VULNERABILITIES', analysis.vulnerabilities, [231, 76, 60]);
        addSection('PROCEDURAL RISKS', analysis.procedural, [155, 89, 182]);

        // ── Applicable Sections ───────────────────────────────────────
        checkY(16);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(201, 168, 76);
        doc.text('APPLICABLE LEGAL SECTIONS', margin, y);
        y += 6;
        (analysis.sections || []).forEach(s => {
            checkY(12);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(52, 152, 219);
            doc.text(s.code, margin + 3, y);
            y += 5;
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(180, 180, 180);
            const lines = doc.splitTextToSize(s.desc, contentW - 6);
            doc.text(lines, margin + 6, y);
            y += lines.length * 5 + 2;
        });
        y += 4;

        // ── Strategy ──────────────────────────────────────────────────
        checkY(16);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(201, 168, 76);
        doc.text('STRATEGIC RECOMMENDATIONS', margin, y);
        y += 6;
        (analysis.strategy || []).forEach(s => {
            checkY(16);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(46, 204, 113);
            doc.text(s.title.replace(/[🎯📋🔍⚔]/g, ''), margin + 3, y);
            y += 5;
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(200, 200, 200);
            const lines = doc.splitTextToSize(s.body, contentW - 6);
            checkY(lines.length * 5 + 2);
            doc.text(lines, margin + 3, y);
            y += lines.length * 5 + 4;
        });

        // ── Opponent Simulation ───────────────────────────────────────
        checkY(16);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(201, 168, 76);
        doc.text('OPPONENT STRATEGY SIMULATION', margin, y);
        y += 6;
        (analysis.opponent || []).forEach(o => {
            checkY(20);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(231, 76, 60);
            const argLines = doc.splitTextToSize(o.arg.replace('⚔ ', ''), contentW);
            doc.text(argLines, margin + 3, y);
            y += argLines.length * 5 + 2;
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(180, 200, 180);
            const cLines = doc.splitTextToSize('Counter: ' + o.counter, contentW - 6);
            checkY(cLines.length * 5 + 2);
            doc.text(cLines, margin + 3, y);
            y += cLines.length * 5 + 4;
        });

        // ── Missing Info ──────────────────────────────────────────────
        addSection('MISSING INFORMATION / GAPS', analysis.missing, [243, 156, 18]);

        // ── Footer ────────────────────────────────────────────────────
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(100, 100, 100);
            doc.text(
                'NYAAY AI | Confidential & Secure | SDG 16 Aligned | Page ' + i + ' of ' + pageCount,
                W / 2, 287, { align: 'center' }
            );
        }

        // ── Save ──────────────────────────────────────────────────────
        const filename = `NYAAY_AI_Case_Analysis_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(filename);
    } catch (err) {
        console.error('PDF export error:', err);
        alert('PDF export failed. Please ensure jsPDF is loaded.');
    }
}

function exportDraftPDF() {
    const analysis = typeof currentAnalysis !== 'undefined' ? currentAnalysis : null;
    const draftTitle = document.getElementById('draftDocTitle')?.textContent || 'LEGAL DRAFT';
    const draftBody = document.getElementById('draftDocBody')?.innerText || '';

    if (!draftBody.trim()) {
        alert('No draft content to export. Please generate a draft first.');
        return;
    }

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
        const W = doc.internal.pageSize.getWidth();
        const margin = 20;
        const contentW = W - margin * 2;
        let y = 15;

        // Header
        doc.setFillColor(10, 14, 26);
        doc.rect(0, 0, W, 40, 'F');
        doc.setTextColor(201, 168, 76);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.text('NYAAY AI', W / 2, 16, { align: 'center' });
        doc.setFontSize(11);
        doc.setTextColor(200, 200, 200);
        doc.text(draftTitle.replace(/[📋⚖🎯]/g, '').trim(), W / 2, 26, { align: 'center' });
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.text('PRIVILEGED & CONFIDENTIAL | ' + new Date().toLocaleDateString('en-IN'), W / 2, 34, { align: 'center' });
        y = 50;

        // Body
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(50, 50, 50);
        const lines = doc.splitTextToSize(draftBody, contentW);
        lines.forEach(line => {
            if (y > 270) { doc.addPage(); y = 20; }
            doc.text(line, margin, y);
            y += 6;
        });

        // Page numbers
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text('NYAAY AI | Page ' + i + ' of ' + pageCount, W / 2, 287, { align: 'center' });
        }

        doc.save(`NYAAY_AI_Draft_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
        console.error('Draft PDF error:', err);
        alert('PDF export failed. Please try again.');
    }
}
