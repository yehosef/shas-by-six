<?php
$base_dir = "/Volumes/code/work/shasbysix";
$sefaria_books = "/Sefaria-Export/cltk-flat/Talmud/Bavli";
$pattern = "/Seder*/*/Hebrew/merged.json";

$rashi_pattern = "/Commentary/Rashi/Seder*/*/Hebrew/merged.json";
$tosfos_pattern = "/Commentary/Tosafot/Seder*/*/Hebrew/merged.json";
$glob = glob($base_dir . $sefaria_books . $pattern);
$glob = glob($base_dir . $sefaria_books . $rashi_pattern);
$glob = glob($base_dir . $sefaria_books . $tosfos_pattern);

/*
 * floor(daf_num/2)+1 daf_num%2?b:a
 */

$db = new PDO('sqlite:shasbysix.db');
//$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);


$insert_text_stmt = $db->query('SELECT * from text_type');
while ($row = $insert_text_stmt->fetch(\PDO::FETCH_ASSOC)) {
    print_r($row);
}

$insert_text_stmt = $db->prepare("insert into text (tractate_id, amud, type, line, text) 
               VALUES (:tractate_id, :amud, :type, :line, :text) ON CONFLICT DO NOTHING ");

$select_tractate_stmt = $db->prepare("Select * from tractate where name_en = :name");
$inser_tractate_stmt = $db->prepare("insert into tractate (name_en) values (:name)");


foreach ($glob as $filename) {

    list($text_type, $tractate_name) = tractate_info($filename);

    $select_tractate_stmt->execute([':name' => $tractate_name]);

    $row = $select_tractate_stmt->fetch(\PDO::FETCH_ASSOC);

    if ($row) {
        $tractate_id = $row['id'];
    } else {
        $success = $inser_tractate_stmt->execute([':name' => $tractate_name]);
        $tractate_id = $db->lastInsertId();
    }


    $string = file_get_contents($filename);
    $json_a = json_decode($string, true);

    $text_arr = $json_a['text'];
    foreach ($text_arr as $ref_string => $text) {
        list($daf_ref, $line_ref) = explode(', ', $ref_string);
        $amud = str_replace('_Daf', '', $daf_ref);
        $line = str_replace('_Line', '', $line_ref);

        $data = [
            'amud' => $amud,
            'line' => $line,
            'text' => $text,
            'type' => $text_type,
            'tractate_id' => $tractate_id,
        ];
        $insert_text_stmt->execute($data);


    }
    print('great');
}
print_r($glob);
//$string = file_get_contents("/Volumes/code/work/shasbysix/Sefaria-Export");
//$json_a = json_decode($string,true);

function tractate_info($filename)
{
    $path = explode('/', $filename);
    $offset = count($path) - 3;
    $tractate_path = $path[$offset];
    if (strpos($tractate_path, ' on ')) {
        list($type_str, $tractate) = explode(' on ', $tractate_path);
        switch ($type_str) {
            case 'Rashi':
                $type = 1;
                break;
            case 'Tosafot':
                $type = 2;
                break;
            default:
                //error
        }
    } else {
        $type = 0;
        $tractate = $tractate_path;
    }
    return [$type, $tractate];

}