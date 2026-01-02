<?php
require "../auth_check.php";
require "../config.php";

 

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$data = [];

$sql = "SELECT id, Governorate, fromNb, toNb
        FROM governorate
        WHERE isdeleted = 0
        ORDER BY id ASC";

$result = $conn->query($sql);

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}

echo json_encode($data, JSON_UNESCAPED_UNICODE);
