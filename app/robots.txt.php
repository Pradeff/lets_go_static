<?php
header('Content-Type: text/plain; charset=utf-8');
echo "User-Agent: *\nAllow: /\n\nSitemap: ", absolute('/sitemap.xml'), "\n";
