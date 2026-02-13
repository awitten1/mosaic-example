#!/bin/bash

# trying out this dataset: https://www.kaggle.com/datasets/mathurinache/citation-network-dataset

default_path="$HOME/Downloads/dblp.v12.json"
file="${FILE_PATH:=${default_path}}"
duckdb -c "$(cat <<EOF
  attach 'citations.db' as citations; use citations;
  create table publications as
    select id,title,authors,"references" from '$file';
  create table citations as
    select id citer,unnest("references") citee from publications;
  alter table publications drop column "references";
)"
