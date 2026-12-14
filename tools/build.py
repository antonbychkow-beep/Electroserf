#!/usr/bin/env python3
"""Собирает страницы сайта: _src/pages/*.html + общие шапка, подвал и окно заявки.

Запуск из корня репозитория:  python3 tools/build.py
Результат — готовые .html в корне (их и отдаёт GitHub Pages).
В начале каждой страницы — комментарий с настройками:
  title, desc — заголовок и описание; page — пункт меню, который подсветить;
  script — модуль из js/ (по умолчанию page); three — нужна ли three.js.
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / '_src'
VER = '11'


def part(name):
    return (SRC / 'partials' / f'{name}.html').read_text(encoding='utf-8')


def meta(text):
    m = re.match(r'<!--\n(.*?)\n-->\n', text, re.S)
    conf = dict(line.split(': ', 1) for line in m.group(1).splitlines()) if m else {}
    return conf, text[m.end():] if m else text


def build(path):
    conf, body = meta(path.read_text(encoding='utf-8'))
    page = conf.get('page', '')
    header = part('header')
    # подсветка пункта меню текущей страницы
    header = re.sub(r'(<a [^>]*data-page="%s")' % re.escape(page), r'\1 aria-current="page"', header) if page else header
    head = part('head').replace('{{title}}', conf.get('title', 'Electroserf')).replace('{{desc}}', conf.get('desc', ''))
    head = head.replace('{{base}}', conf.get('base', ''))
    script = conf.get('script', 'page')
    html = '\n'.join([
        head.replace('{{v}}', VER),
        f'<body data-page="{page}">',
        part('sprite'), header, body.strip(), part('footer'), part('dialog'),
        f'<script type="module" src="js/{script}.js?v={VER}"></script>',
        '</body>', '</html>', ''])
    out = ROOT / path.name
    out.write_text(html, encoding='utf-8')
    print('собрано:', out.name)


if __name__ == '__main__':
    for p in sorted((SRC / 'pages').glob('*.html')):
        build(p)
