<?php
require "../auth_check.php";
require "../config.php";


$cities = [];

$sql = "SELECT id, city_name, Judiciary 
        FROM cities 
        WHERE isdeleted = 0 
        ORDER BY id DESC";

$result = $conn->query($sql);

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $cities[] = $row;
    }
}

echo json_encode($cities, JSON_UNESCAPED_UNICODE);
