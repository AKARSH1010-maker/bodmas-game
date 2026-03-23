<?php
$file = 'scores.json';

$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$score = isset($_POST['score']) ? intval($_POST['score']) : 0;

if ($name === '') {
    echo "Name is required.";
    exit;
}

if (!file_exists($file)) {
    file_put_contents($file, json_encode([]));
}

$data = json_decode(file_get_contents($file), true);

if (!is_array($data)) {
    $data = [];
}

$data[] = [
    'name' => htmlspecialchars($name),
    'score' => $score
];

usort($data, function ($a, $b) {
    return $b['score'] - $a['score'];
});

$data = array_slice($data, 0, 10);

file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT));

echo "Score saved successfully!";
?>