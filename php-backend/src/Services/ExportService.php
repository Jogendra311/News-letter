<?php
declare(strict_types=1);

namespace Portal\Services;

use Mpdf\Mpdf;
use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\SimpleType\Jc;
use Portal\Config\Database;
use Portal\Core\Security;

final class ExportService
{
    public function filterPagesByScope(array $doc, string $scope): array
    {
        $pages = $doc['editableContent']['pages'] ?? [];
        if ($scope === 'all' || $scope === 'bilingual') {
            return $pages;
        }
        $filtered = array_values(array_filter($pages, static fn(array $p) => ($p['language'] ?? 'en') === $scope));
        return $filtered !== [] ? $filtered : $pages;
    }

    public function exportHtml(array $doc, string $scope = 'all'): string
    {
        $pages = $this->filterPagesByScope($doc, $scope);
        $pageCfg = $doc['pageConfiguration'] ?? ['size' => 'A4', 'orientation' => 'portrait'];
        $widthMm = ($pageCfg['orientation'] ?? 'portrait') === 'landscape' ? 297 : 210;
        $heightMm = ($pageCfg['orientation'] ?? 'portrait') === 'landscape' ? 210 : 297;
        $titleEsc = Security::escapeHtml((string)($doc['title'] ?? 'Document'));

        $pagesHtml = '';
        foreach ($pages as $page) {
            $bg = Security::escapeHtml((string)($page['backgroundColor'] ?? '#ffffff'));
            $elementsHtml = '';
            foreach (($page['elements'] ?? []) as $el) {
                $elementsHtml .= $this->renderElementToHtml($el);
            }
            $pagesHtml .= "<section class=\"doc-page\" style=\"width:{$widthMm}mm;min-height:{$heightMm}mm;background:{$bg};position:relative;overflow:hidden;margin:0 auto 16px auto;box-sizing:border-box;page-break-after:always;\">{$elementsHtml}</section>";
        }

        return "<!doctype html>
<html lang=\"hi\">
<head>
<meta charset=\"utf-8\" />
<title>{$titleEsc}</title>
<style>
  @page { size: {$pageCfg['size']} {$pageCfg['orientation']}; margin: 0; }
  body { margin: 0; padding: 16px; background: #f1f5f9; font-family: 'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif; color: #1e293b; }
  @media print { body { padding: 0; background: #ffffff; } .doc-page { margin: 0 !important; box-shadow: none !important; } }
</style>
</head>
<body>
{$pagesHtml}
</body>
</html>";
    }

    public function exportPdf(array $doc, string $scope = 'all'): string
    {
        $pageCfg = $doc['pageConfiguration'] ?? ['size' => 'A4', 'orientation' => 'portrait'];
        $format = strtoupper((string)($pageCfg['size'] ?? 'A4'));
        if (($pageCfg['orientation'] ?? 'portrait') === 'landscape') {
            $format .= '-L';
        }

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => $format,
            'margin_left' => 0,
            'margin_right' => 0,
            'margin_top' => 0,
            'margin_bottom' => 0,
            'autoScriptToLang' => true,
            'autoLangToFont' => true,
            'default_font' => 'freesans',
        ]);
        $mpdf->SetTitle((string)($doc['title'] ?? 'Document'));
        $mpdf->WriteHTML($this->exportHtml($doc, $scope));
        return (string)$mpdf->Output('', 'S');
    }

    public function exportDocx(array $doc, string $scope = 'all'): string
    {
        $phpWord = new PhpWord();
        $phpWord->getSettings()->setUpdateFields(true);
        $phpWord->setDefaultFontName('Noto Sans Devanagari');
        $phpWord->setDefaultFontSize(11);

        $pages = $this->filterPagesByScope($doc, $scope);
        $pageCfg = $doc['pageConfiguration'] ?? ['size' => 'A4', 'orientation' => 'portrait', 'margins' => ['top' => 15, 'right' => 15, 'bottom' => 15, 'left' => 15]];
        $margins = $pageCfg['margins'] ?? ['top' => 15, 'right' => 15, 'bottom' => 15, 'left' => 15];

        foreach ($pages as $page) {
            $section = $phpWord->addSection([
                'orientation' => ($pageCfg['orientation'] ?? 'portrait') === 'landscape' ? 'landscape' : 'portrait',
                'marginTop' => ((int)($margins['top'] ?? 15)) * 56.7,
                'marginRight' => ((int)($margins['right'] ?? 15)) * 56.7,
                'marginBottom' => ((int)($margins['bottom'] ?? 15)) * 56.7,
                'marginLeft' => ((int)($margins['left'] ?? 15)) * 56.7,
            ]);

            $elements = $page['elements'] ?? [];
            usort($elements, static fn($a, $b) => ((int)($a['y'] ?? 0)) <=> ((int)($b['y'] ?? 0)));

            foreach ($elements as $el) {
                $type = $el['type'] ?? 'text';
                if ($type === 'text' || $type === 'header' || $type === 'footer') {
                    $plainText = trim(strip_tags((string)($el['html'] ?? $el['text'] ?? '')));
                    if ($plainText === '') {
                        continue;
                    }
                    $style = $el['style'] ?? [];
                    $align = match ($style['textAlign'] ?? 'left') {
                        'center' => Jc::CENTER,
                        'right' => Jc::RIGHT,
                        'justify' => Jc::BOTH,
                        default => Jc::START,
                    };
                    $fontStyle = [
                        'name' => ($page['language'] ?? 'en') === 'hi' ? 'Noto Sans Devanagari' : 'Calibri',
                        'size' => max(8, (int)round(((float)($style['fontSize'] ?? 13)) * 0.75)),
                        'bold' => (($style['fontWeight'] ?? '400') === '700' || ($style['fontWeight'] ?? '') === 'bold'),
                        'italic' => (($style['fontStyle'] ?? '') === 'italic'),
                        'color' => ltrim((string)($style['color'] ?? '1E293B'), '#'),
                    ];
                    foreach (preg_split('/\r\n|\r|\n/', $plainText) as $line) {
                        $section->addText($line, $fontStyle, ['alignment' => $align, 'spaceAfter' => 80]);
                    }
                } elseif ($type === 'stat-cards' && !empty($el['cards'])) {
                    $table = $section->addTable(['borderSize' => 6, 'borderColor' => '9A7BC2', 'cellMargin' => 100]);
                    $table->addRow();
                    foreach ($el['cards'] as $card) {
                        $cell = $table->addCell(2200);
                        $cell->addText((string)($card['label'] ?? ''), ['bold' => true, 'size' => 10], ['alignment' => Jc::CENTER]);
                        $cell->addText((string)($card['value'] ?? ''), ['bold' => true, 'size' => 14, 'color' => '664595'], ['alignment' => Jc::CENTER]);
                    }
                } elseif ($type === 'table' && !empty($el['rows'])) {
                    $table = $section->addTable(['borderSize' => 6, 'borderColor' => 'CBD5E1', 'cellMargin' => 80]);
                    foreach ($el['rows'] as $row) {
                        $table->addRow();
                        foreach ($row as $cellText) {
                            $table->addCell(2200)->addText((string)$cellText, ['size' => 10]);
                        }
                    }
                } elseif ($type === 'image' || $type === 'logo-card') {
                    $resolvedSrc = $this->resolveSafeImageDataUrl((string)($el['src'] ?? ''));
                    if ($resolvedSrc !== '' && preg_match('#^data:image/(png|jpeg|jpg);base64,([A-Za-z0-9+/=]+)$#i', $resolvedSrc, $m)) {
                        $imgBin = base64_decode($m[2], true);
                        if ($imgBin !== false && $imgBin !== '') {
                            $tmpImg = tempnam(sys_get_temp_dir(), 'docx_img_') . '.' . strtolower($m[1] === 'jpeg' ? 'jpg' : $m[1]);
                            file_put_contents($tmpImg, $imgBin);
                            try {
                                $widthPt = max(40, min(420, (int)round(((float)($el['w'] ?? 160)) * 0.65)));
                                $section->addImage($tmpImg, ['width' => $widthPt]);
                            } catch (\Throwable) {
                                // Skip malformed raster image without aborting DOCX export
                            } finally {
                                @unlink($tmpImg);
                            }
                        }
                    } elseif (!empty($el['caption']) || !empty($el['label'])) {
                        $labelTxt = trim((string)($el['caption'] ?? $el['label'] ?? ''));
                        if ($labelTxt !== '') {
                            $section->addText($labelTxt, ['size' => 9, 'italic' => true, 'color' => '475569']);
                        }
                    }
                }
            }
        }

        $tmpFile = tempnam(sys_get_temp_dir(), 'docx_');
        $writer = IOFactory::createWriter($phpWord, 'Word2007');
        $writer->save($tmpFile);
        $binary = (string)file_get_contents($tmpFile);
        @unlink($tmpFile);
        return $binary;
    }

    private function renderElementToHtml(array $el): string
    {
        $x = (float)($el['x'] ?? 0);
        $y = (float)($el['y'] ?? 0);
        $w = (float)($el['w'] ?? 200);
        $h = (float)($el['h'] ?? 40);
        $z = (int)($el['zIndex'] ?? 1);
        $s = $el['style'] ?? [];
        $basePos = "position:absolute;left:{$x}px;top:{$y}px;width:{$w}px;height:{$h}px;z-index:{$z};box-sizing:border-box;";
        $type = $el['type'] ?? 'text';

        if ($type === 'shape') {
            $bg = Security::escapeHtml((string)($s['backgroundColor'] ?? '#664595'));
            $radius = Security::escapeHtml((string)($s['borderRadius'] ?? '0px'));
            return "<div style=\"{$basePos}background:{$bg};border-radius:{$radius};\"></div>";
        }

        if ($type === 'text' || $type === 'header' || $type === 'footer') {
            $color = Security::escapeHtml((string)($s['color'] ?? '#1e293b'));
            $bg = Security::escapeHtml((string)($s['backgroundColor'] ?? 'transparent'));
            $fontSize = (float)($s['fontSize'] ?? 13);
            $align = Security::escapeHtml((string)($s['textAlign'] ?? 'left'));
            $content = Security::sanitizeRichTextHtml((string)($el['html'] ?? nl2br(Security::escapeHtml((string)($el['text'] ?? '')))));
            return "<div style=\"{$basePos}color:{$color};background:{$bg};font-size:{$fontSize}px;text-align:{$align};line-height:1.5;padding:4px 8px;\">{$content}</div>";
        }

        if ($type === 'stat-cards' && !empty($el['cards'])) {
            $cardsHtml = '';
            foreach ($el['cards'] as $c) {
                $lbl = Security::escapeHtml((string)($c['label'] ?? ''));
                $val = Security::escapeHtml((string)($c['value'] ?? ''));
                $cardsHtml .= "<div style=\"flex:1;background:#fff;border:1.5px solid #9a7bc2;border-radius:12px;padding:10px;text-align:center;\"><div style=\"font-size:11px;color:#475569;\">{$lbl}</div><div style=\"font-size:20px;font-weight:700;color:#664595;\">{$val}</div></div>";
            }
            return "<div style=\"{$basePos}display:flex;gap:12px;align-items:center;\">{$cardsHtml}</div>";
        }

        if ($type === 'table' && !empty($el['rows'])) {
            $rowsHtml = '';
            foreach ($el['rows'] as $row) {
                $cells = '';
                foreach ($row as $cell) {
                    $cells .= '<td style="border:1px solid #cbd5e1;padding:6px 8px;">' . Security::escapeHtml((string)$cell) . '</td>';
                }
                $rowsHtml .= "<tr>{$cells}</tr>";
            }
            return "<div style=\"{$basePos}\"><table style=\"width:100%;border-collapse:collapse;font-size:12px;\">{$rowsHtml}</table></div>";
        }

        if ($type === 'image' || $type === 'logo-card') {
            $safeSrc = $this->resolveSafeImageDataUrl((string)($el['src'] ?? ''));
            if ($safeSrc === '') {
                $fallback = Security::escapeHtml((string)($el['caption'] ?? $el['label'] ?? ''));
                return $fallback !== '' ? "<div style=\"{$basePos}display:flex;align-items:center;justify-content:center;border:1px solid #cbd5e1;font-size:11px;color:#475569;\">{$fallback}</div>" : '';
            }
            $fit = Security::escapeHtml((string)($s['objectFit'] ?? 'contain'));
            $alt = Security::escapeHtml((string)($el['alt'] ?? $el['caption'] ?? 'Image'));
            $radius = Security::escapeHtml((string)($s['borderRadius'] ?? '0px'));
            $srcEsc = Security::escapeHtml($safeSrc);
            return "<div style=\"{$basePos}overflow:hidden;border-radius:{$radius};\"><img src=\"{$srcEsc}\" alt=\"{$alt}\" style=\"width:100%;height:100%;object-fit:{$fit};display:block;\" /></div>";
        }

        return '';
    }

    private function resolveSafeImageDataUrl(string $src): string
    {
        $trimmed = trim($src);
        if ($trimmed === '') {
            return '';
        }

        if (preg_match('#^data:image/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$#i', $trimmed)) {
            return $trimmed;
        }

        if (preg_match('#/api/assets/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/file$#', $trimmed, $m)) {
            try {
                $pdo = Database::connection();
                $stmt = $pdo->prepare('SELECT MimeType, Base64Content FROM dbo.Assets WHERE AssetId = :id');
                $stmt->execute([':id' => $m[1]]);
                $row = $stmt->fetch();
                if ($row && !empty($row['Base64Content'])) {
                    $mime = (string)$row['MimeType'];
                    if (in_array($mime, ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'], true)) {
                        return "data:{$mime};base64," . (string)$row['Base64Content'];
                    }
                }
            } catch (\Throwable) {
                return '';
            }
        }

        return '';
    }
}
