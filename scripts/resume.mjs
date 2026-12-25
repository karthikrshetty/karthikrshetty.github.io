// Builds the resume PDF from src/data.js, so the site and the PDF never disagree.
import { createWriteStream, mkdirSync } from 'node:fs';
import PDFDocument from 'pdfkit';
import { profile, projects, skills, roles, education } from '../src/data.js';

mkdirSync('public', { recursive: true });
const doc = new PDFDocument({ size: 'A4', margins: { top: 34, bottom: 24, left: 48, right: 48 }, info: { Title: `${profile.name} resume`, Author: profile.name } });
doc.pipe(createWriteStream('public/Karthik_R_Shetty_Resume.pdf'));
const width = doc.page.width - 96;
const bold = (size) => doc.font('Helvetica-Bold').fontSize(size).fillColor('#10263a');
const body = () => doc.font('Helvetica').fontSize(9).fillColor('#1d2f3f');
const heading = (text) => {
  doc.moveDown(0.5);
  bold(12).text(text, 48);
  doc.moveTo(48, doc.y + 1).lineTo(48 + width, doc.y + 1).lineWidth(0.7).stroke('#84b0b7');
  doc.moveDown(0.4);
};
const bullets = (list) => body().list(list, 52, doc.y, { bulletRadius: 1.4, textIndent: 10, bulletIndent: 0, lineGap: 0.8, paragraphGap: 1.2, width: width - 4 });
const titled = (left, right) => {
  const y = doc.y;
  bold(10.5).text(left, 48, y, { width: width - 120 });
  const after = doc.y;
  body().text(right, 48, y + 0.5, { width, align: 'right' });
  doc.x = 48;
  doc.y = after + 1;
};

bold(21).text(profile.name);
body().fontSize(11).text([`${profile.role}, ${profile.place}`, ...Object.values(profile.contact).filter(Boolean)].join('  |  '));
doc.moveDown(0.5);
body().text(`${profile.line} ${profile.summary}`, { lineGap: 1 });

heading('Experience');
roles.forEach((r, i) => {
  if (i) doc.moveDown(0.4);
  titled(`${r.title}, ${r.org}`, r.dates);
  bullets(r.points);
});
heading('LLM systems built at IBM');
projects.forEach((p, i) => {
  if (i) doc.moveDown(0.35);
  bold(10.5).text(p.title, 48);
  bullets([p.summary, ...p.points, `How it runs: ${p.flow.join('; ')}.`]);
});
heading('Skills');
skills.forEach((s) => {
  bold(9.5).text(`${s.title}: `, 48, doc.y, { continued: true });
  body().text(s.items.join(', '), { lineGap: 0.8 });
  doc.moveDown(0.15);
});
heading('Education');
education.forEach((e) => {
  titled(e.title, e.dates);
  body().text(`${e.org}. ${e.note}`);
  doc.moveDown(0.25);
});
doc.end();
