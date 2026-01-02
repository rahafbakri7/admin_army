<?php 
require "../auth_check.php";
require "../config.php";



$sql = "SELECT id, Rank FROM rank WHERE isdeleted = 0 ORDER BY id ASC";
$result = $conn->query($sql);

$ranks = [];

while ($row = $result->fetch_assoc()) {
    $ranks[] = $row;
}

echo json_encode($ranks);
