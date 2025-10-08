<?php

class DB2
{
    public static function get_all_tractates()
    {
        $results = DB::select(
            "select
                t.id,
                t.name_en as tractate,
                s.name_en as seder, 1 as completed,
                t.amud_count
            from tractate t
            join seder s on t.seder_id = s.id
            order by s.id asc, t.order_seq asc");

        $results = json_decode(json_encode($results), true);
        return $results;
    }

    public static function get_tractate($tractate)
    {
        $tractate_results = DB::select("select
                            t.id,
                            t.name_en as tractate,
                            s.name_en as seder, 1 as completed,
                            t.amud_count
                           from tractate t
                           join seder s on t.seder_id = s.id
                           where lower(tractate) = :tractate
                           order by s.id asc, t.order_seq asc",
            ['tractate' => strtolower($tractate)]);

        $result = json_decode(json_encode($tractate_results[0]), true);
        //  todo - check if valid
        return $result;
    }

    public static function get_prev_tractate($tractate)
    {
        $tractate = strtolower($tractate);
        $all_tractates = self::get_all_tractates();

        $last_row = end($all_tractates);
        $found_row = [];
        while ($current_row = current($all_tractates)) {
            prev($all_tractates);
            if (strtolower($current_row['tractate']) == $tractate) {
                $found_row = current($all_tractates);
                break;
            }
        }
        if (!$found_row) {
            $found_row = $last_row;
        }

        return $found_row;

    }

    public static function get_prev_amud($tractate, $amud)
    {
        if ($amud == 2) {
            $prev_tractate = self::get_prev_tractate($tractate)['tractate'];
            $tractate_info = self::get_tractate($prev_tractate);
            $prev_amud = $tractate_info['amud_count'] + 1;
        } else {
            $prev_tractate = $tractate;
            $prev_amud = $amud - 1;
        }

        $daf = self::convert_amud2daf($prev_amud);
        return $prev_tractate . '-' . $daf;

    }

    public static function get_next_tractate($tractate)
    {
        $tractate = strtolower($tractate);
        $all_tractates = self::get_all_tractates();
        $found_row = [];
        while ($current_row = current($all_tractates)) {
            next($all_tractates);
            if (strtolower($current_row['tractate']) == $tractate) {
                $found_row = current($all_tractates);
                break;
            }
        }
        if (!$found_row) {
            $found_row = reset($all_tractates);
        }

        return $found_row;
    }

    public static function get_next_amud($tractate, $amud)
    {

        $tractate_info = self::get_tractate($tractate);

        if ($amud > $tractate_info['amud_count']) {
            $next_amud = 2;
            $next_tractate = self::get_next_tractate($tractate)['tractate'];
        } else {
            $next_tractate = $tractate;
            $next_amud = $amud + 1;
        }

        $daf = self::convert_amud2daf($next_amud);
        return $next_tractate . '-' . $daf;

    }

    public static function get_sections($tractate)
    {
        $sections = DB::select("
            select
                s.*
            from sections s

            where s.amud_ref like :tractate",
            ['tractate' => $tractate.'%']);

        return $sections;

    }

    public static function get_text($tractate, $amud, array $types = ['gemara', 'rashi', 'tosafot'])
    {
        $all_text = [];
        foreach ($types as $type) {
            $suffix = ($type == 'gemara') ? '' : '-' . $type;
            $filename = '../../data/' . strtolower($tractate) . $suffix . '.json';
            $string = file_get_contents($filename);
            $json_a = json_decode($string, true);

            $text = $json_a['text'][$amud] ?? [];
            $all_text[$type] = $text;
        }

        return $all_text;

    }

    public static function get_line($tractate, $amud, $line, $type = 'gemara')
    {
        $all_text = [];

        $text = self::get_text($tractate, $amud, [$type]);

        return $all_text;

    }

    /**
     *
     *
     *
     *
     *
     */
    public static function convert_daf2amud($daf)
    {
        $daf = strtolower(trim($daf));
        $daf_num = intval($daf);
        $amud = ($daf_num - 1) * 2;
        $amud_letter = str_replace($daf_num, '', $daf);

        switch ($amud_letter) {
            case 'a':
                // add 0
                break;
            case 'b':
                $amud += 1;
                break;
            default:
                //error
        }
        return $amud;

    }

    public static function convert_amud2daf($amud_num)
    {
        $daf = floor($amud_num / 2) + 1;
        $amud = $amud_num % 2 ? 'b' : 'a';
        return $daf . $amud;


    }


}
