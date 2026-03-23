<?php
$file = 'scores.json';

if (!file_exists($file)) {
    file_put_contents($file, json_encode([]));
}

header('Content-Type: application/json');
echo file_get_contents($file);
?>